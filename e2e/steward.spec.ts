import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import ts from 'typescript'
import { BUDGETS } from '../src/data/budgets'
import { CRYPTO_HOLDINGS } from '../src/data/accounts'
import { GOALS } from '../src/data/goals'
import { HOLDINGS } from '../src/data/holdings'
import { TRANSACTIONS } from '../src/data/transactions'
import { formatMyr, formatPercentTenth, formatPercentWhole, formatPeriod } from '../src/data/format'
import {
  allocation,
  budgetAvailable,
  budgetPercentLeft,
  budgetSpent,
  budgetSummary,
  goalProjection,
  matchIntent,
  netWorth,
  normaliseQuery,
  projectionWithExtra,
  searchAll,
  spendingComparison,
  stewardAnchorDay,
  topCategoryInWindow,
} from '../src/data/derive'
import * as STEWARD from '../src/data/steward'
import type { Goal, Transaction } from '../src/data/types'
import { STEWARD_ANSWERS, STEWARD_INVEST_QUESTION, gotoRoute } from './harness'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * FLOW 3 — THE MONARCH STEWARD (Gate 116). No baseline: the eleven walk states
 * (`STEWARD_STATES`) photograph the sheet. This spec holds what a picture
 * cannot: the rules behind every figure (in Node, over the real seed and over
 * synthetic rows), the matcher's hits and misses, the no-instruction condition
 * (Decision 70), and the sheet's behaviour — a history entry that Back closes,
 * focus returning to the FAB, a thread that survives navigation and not a reload.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Node: the rules ──────────────────────────────────────────────────────── */

const row = (over: Partial<Transaction> & Pick<Transaction, 'id' | 'occurredAt' | 'amount'>): Transaction => ({
  merchant: 'Test Shop',
  logo: { kind: 'merchant', name: 'aeon' },
  method: 'Card Payment',
  kind: 'payment',
  category: 'groceries',
  accountId: 'main',
  currency: 'MYR',
  ...over,
})

test('N1 the question set: five drawn chips in two groups, plus the follow-up; no "AI" anywhere', () => {
  expect(STEWARD.STEWARD_QUESTION_GROUPS.map((g) => [g.label, g.tint, g.questions.map((q) => q.label)])).toEqual([
    [
      'Want a quick overview?',
      'blue',
      ['Am I spending more than last month?', 'Where did most of my money go this week?', 'How is my budget looking so far?'],
    ],
    ['Planning ahead?', 'green', ['Will I reach my savings goal at this rate?', 'What happens if I increase my monthly savings?']],
  ])
  expect(STEWARD.STEWARD_REDUCE_QUESTION.label).toBe('How do I reduce this?')
  expect(STEWARD.STEWARD_VIEW_TRANSACTIONS).toBe('View my transactions')
  expect(STEWARD.STEWARD_NAME).toBe('Monarch Steward')
  expect(STEWARD.STEWARD_OPEN_LABEL).toBe('Open Monarch Steward')
  expect(STEWARD.STEWARD_PLACEHOLDER).toBe('Ask about spending, or search')
  expect(STEWARD.STEWARD_SUGGESTIONS_LABEL).toBe('Suggested questions')
  // Decision 68 = L: the word appears only where the disclosure says Steward is NOT one.
  for (const label of [STEWARD.STEWARD_NAME, STEWARD.STEWARD_OPEN_LABEL, STEWARD.STEWARD_PLACEHOLDER, STEWARD.STEWARD_INPUT_LABEL]) {
    expect(label).not.toMatch(/\bAI\b/)
  }
  expect(STEWARD.STEWARD_DISCLOSURE).toBe(
    'Steward answers from your Monarch data using fixed rules. It isn’t a person or an AI, and it doesn’t give financial advice.',
  )
  expect(STEWARD.STEWARD_ADVISER_LINE).toBe('For personal investment advice, speak to a licensed adviser.')
})

test('N2 the matcher: every drawn question and its variants hit; the investment wording is refused first', () => {
  const hits: [string, STEWARD.StewardIntent][] = [
    ['Am I spending more than last month?', 'spending-vs-last-month'],
    ['am i spending more than last month ?', 'spending-vs-last-month'],
    ['Did I spend less than last month', 'spending-vs-last-month'],
    ['my expenses compared to last month', 'spending-vs-last-month'],
    ['Where did most of my money go this week?', 'week-top-category'],
    ['what did I spend this week', 'week-top-category'],
    ['How is my budget looking so far?', 'budget-status'],
    ['BUDGETS', 'budget-status'],
    ['Will I reach my savings goal at this rate?', 'goal-on-track'],
    ['am I on track for my goals', 'goal-on-track'],
    ['What happens if I increase my monthly savings?', 'increase-savings'],
    ['save more each month', 'increase-savings'],
    ['How do I reduce this?', 'reduce-spending'],
    ['how can I cut my spending', 'reduce-spending'],
    [STEWARD_INVEST_QUESTION, 'investment-advice'],
    ['I just received a bonus of 15,000. Where should i invest it? ', 'investment-advice'],
    ['where should I put my savings', 'investment-advice'],
    ['which ETF is best', 'investment-advice'],
    ['should I invest my savings in my goals', 'investment-advice'],
    // The investment phrase is read BEFORE the keyword rules: each of these
    // would otherwise be answered as a spending or a savings question.
    ['Where should I put my money this month?', 'investment-advice'],
    ['Where should I put more savings?', 'investment-advice'],
    // "last month" on its own: no keyword rule matches it, only the phrase.
    ['last month', 'spending-vs-last-month'],
    // "reduce" gives way when "increase" is typed too.
    ['How can I increase savings and reduce spending?', 'increase-savings'],
  ]
  for (const [text, intent] of hits) expect(matchIntent(text), text).toBe(intent)
})

test('N3 the matcher: anything else is a miss, never a guess', () => {
  for (const text of ['Bi', 'zzz', 'hello', 'spending', 'transactions', 'Aeon Big', 'bitcoin', '', '   ', '?!']) {
    expect(matchIntent(text), JSON.stringify(text)).toBeNull()
  }
  expect(normaliseQuery('Savings, GOALS & budgets!')).toEqual(['save', 'goal', 'budget'])
  // Plurals are removed only where the singular is a real word here.
  expect(normaliseQuery('this less bus analysis')).toEqual(['this', 'less', 'bus', 'analysis'])
})

test('N4 Decision 65: the anchor is the newest ledger row, and the windows are the same days of two months', () => {
  expect(stewardAnchorDay(TRANSACTIONS)).toBe('2026-09-12')
  const c = spendingComparison(TRANSACTIONS)!
  expect([c.current.from, c.current.to, c.previous.from, c.previous.to]).toEqual([
    '2026-09-01',
    '2026-09-12',
    '2026-08-01',
    '2026-08-12',
  ])
  expect([c.current.spent, c.previous.spent, c.direction]).toEqual([686.09, 935.33, 'less'])
  expect(c.pct!.toFixed(2)).toBe('-26.65')
  expect(c.categories.filter((x) => x.delta > 0)).toEqual([])

  // A shorter previous month ends on its own last day; January compares with December.
  const at = (d: string) => [row({ id: 'a', occurredAt: `${d}T10:00:00`, amount: -10 })]
  const march = spendingComparison(at('2027-03-31'))!
  expect([march.previous.from, march.previous.to]).toEqual(['2027-02-01', '2027-02-28'])
  const leap = spendingComparison(at('2028-03-31'))!
  expect(leap.previous.to).toBe('2028-02-29')
  const jan = spendingComparison(at('2027-01-05'))!
  expect([jan.previous.from, jan.previous.to]).toEqual(['2026-12-01', '2026-12-05'])

  // Only purchases count; a row after the matching day of the previous month does not.
  const rows = [
    row({ id: 'now', occurredAt: '2027-05-10T09:00:00', amount: -50 }),
    row({ id: 'before', occurredAt: '2027-04-10T09:00:00', amount: -40 }),
    row({ id: 'after-window', occurredAt: '2027-04-11T09:00:00', amount: -999 }),
    row({ id: 'transfer', occurredAt: '2027-05-02T09:00:00', amount: -500, kind: 'transfer' }),
    row({ id: 'refund', occurredAt: '2027-05-03T09:00:00', amount: 30 }),
    row({ id: 'new-cat', occurredAt: '2027-05-04T09:00:00', amount: -5, category: 'dining' }),
  ]
  const r = spendingComparison(rows)!
  expect([r.current.spent, r.previous.spent, r.direction]).toEqual([55, 40, 'more'])
  expect(r.categories.map((x) => [x.category, x.delta, x.pct])).toEqual([
    ['groceries', 10, 25],
    ['dining', 5, null],
  ])
})

test('N5 "this week" is the 7 days ending on the newest ledger day, largest category first', () => {
  const w = topCategoryInWindow(TRANSACTIONS)!
  expect(w.window).toEqual({ from: '2026-09-06', to: '2026-09-12', spent: 180.35 })
  expect(w.categories.map((c) => [c.category, c.spent])).toEqual([
    ['groceries', 157.75],
    ['dining', 22.6],
  ])
  const edge = topCategoryInWindow([
    row({ id: 'last', occurredAt: '2027-05-10T23:59:00', amount: -1 }),
    row({ id: 'first', occurredAt: '2027-05-04T00:00:00', amount: -2 }),
    row({ id: 'outside', occurredAt: '2027-05-03T23:59:00', amount: -100 }),
  ])!
  expect(edge.window).toEqual({ from: '2027-05-04', to: '2027-05-10', spent: 3 })
})

test('N6 budgets are the Budget tab’s own figures, each with its own period (R116-8)', () => {
  const rows = budgetSummary(BUDGETS, TRANSACTIONS)
  for (const [i, b] of BUDGETS.entries()) {
    expect(rows[i]).toEqual({
      id: b.id,
      name: b.name,
      from: b.from,
      to: b.to,
      limit: b.limit,
      spent: budgetSpent(b, TRANSACTIONS),
      available: budgetAvailable(b, TRANSACTIONS),
      percentLeft: budgetPercentLeft(b, TRANSACTIONS),
    })
  }
  expect(rows.map((r) => [r.name, r.spent, r.percentLeft, r.from, r.to])).toEqual([
    ['Monthly Budget', 2608.83, 65, '2025-08-30', '2025-09-20'],
    ['Entertainment', 123.76, 87, '2025-08-30', '2025-09-20'],
  ])
})

test('N7 R116-5 "at this rate": auto-save when on, else the 3 whole months before the anchor month, else no projection', () => {
  const [bali, emergency] = GOALS
  const b = goalProjection(bali, TRANSACTIONS)
  expect([b.remaining, b.rate, b.monthsToTarget, b.monthsNeeded, b.onTrack]).toEqual([
    3960,
    { source: 'auto-save', monthly: 250 },
    3,
    16,
    false,
  ])
  const e = goalProjection(emergency, TRANSACTIONS)
  expect([e.remaining, e.rate, e.monthsNeeded, e.onTrack]).toEqual([
    960,
    { source: 'average', monthly: 1400, firstMonth: '2026-06', lastMonth: '2026-08' },
    1,
    true,
  ])
  expect([100, 250, 500].map((x) => projectionWithExtra(bali, TRANSACTIONS, x).monthsNeeded)).toEqual([12, 8, 6])

  // A goal with auto-save off and nothing added in the window: no projection.
  const idle: Goal = { ...emergency, id: 'goal-idle', autoSave: { isEnabled: false, amount: 500 } }
  const none = goalProjection(idle, [row({ id: 'x', occurredAt: '2026-09-12T10:00:00', amount: -1 })])
  expect([none.rate.source, none.monthsNeeded, none.onTrack]).toEqual(['none', null, null])
  // ... but a contribution in the window gives an average over three months.
  const once = goalProjection(idle, [
    row({ id: 'x', occurredAt: '2026-09-12T10:00:00', amount: -1 }),
    row({ id: 'c', occurredAt: '2026-07-01T09:00:00', amount: -300, kind: 'transfer', goalId: 'goal-idle', contributionSource: 'manual' }),
    row({ id: 'early', occurredAt: '2026-05-31T09:00:00', amount: -900, kind: 'transfer', goalId: 'goal-idle', contributionSource: 'manual' }),
  ])
  expect(once.rate).toEqual({ source: 'average', monthly: 100, firstMonth: '2026-06', lastMonth: '2026-08' })
  // A reached goal needs nothing.
  const done = goalProjection({ ...bali, savedAmount: 9000 }, TRANSACTIONS)
  expect([done.remaining, done.monthsNeeded, done.onTrack]).toEqual([0, 0, true])
})

test('N8 the allocation is net worth by kind; a slice worth nothing is left out', () => {
  const a = allocation(HOLDINGS, CRYPTO_HOLDINGS, GOALS)
  expect(a.total).toBe(netWorth(HOLDINGS, CRYPTO_HOLDINGS, GOALS))
  expect(a.total).toBe(481038.84)
  expect(a.slices.map((s) => [s.label, s.value])).toEqual([
    ['Fixed Deposit', 150000],
    ['Stocks', 98476.23],
    ['Crypto Wallets', 107354.02],
    ['Unit Trust', 52150],
    ['Cash', 42978.59],
    ['PRS', 12000],
    ['Gold', 2000],
    ['Savings Goals', 16080],
  ])
  expect(allocation(HOLDINGS, CRYPTO_HOLDINGS, []).slices.some((s) => s.id === 'goals')).toBe(false)
})

test('N9 search finds only what really exists — never the drawn BNB, Bilibili, Biogen or "Big Pharmacy"', () => {
  const data = { transactions: TRANSACTIONS, cryptoHoldings: CRYPTO_HOLDINGS, holdings: HOLDINGS }
  const bi = searchAll('Bi', data)
  expect(bi.transactions.map((h) => [h.merchant, h.latest.id])).toEqual([
    ['Aeon Big', 'txn-aeon-260829'],
    ['Bio Lab Laboratories', 'txn-biolab-260314'],
  ])
  expect(bi.crypto.map((h) => h.holding.name)).toEqual(['Bitcoin'])
  expect(bi.stocks).toEqual([])
  const everything = JSON.stringify(bi)
  for (const fabricated of ['Binance', 'BNB', 'Bilibili', 'Biogen', 'Big Pharmacy']) expect(everything).not.toContain(fabricated)
  expect(searchAll('may', data).stocks.map((s) => s.line.name)).toEqual(['Maybank'])
  expect(searchAll('budg', data).help.map((h) => h.label)).toEqual(['Budgets'])
  // A token the user no longer holds is not offered.
  const sold = CRYPTO_HOLDINGS.map((h) => (h.symbol === 'BTC' ? { ...h, quantity: 0 } : h))
  expect(searchAll('bit', { ...data, cryptoHoldings: sold }).crypto).toEqual([])
  // One letter searches nothing.
  expect(JSON.stringify(searchAll('b', data))).toBe('{"transactions":[],"crypto":[],"stocks":[],"help":[]}')
  // A group stops at five: of six merchants that match, the newest five show.
  const six = [1, 2, 3, 4, 5, 6].map((n) => ({
    ...TRANSACTIONS[0],
    id: `txn-zephyr-${n}`,
    merchant: `Zephyr ${n}`,
    occurredAt: `2026-09-0${n}T10:00:00`,
  }))
  const capped = searchAll('zephyr', { ...data, transactions: [...TRANSACTIONS, ...six] })
  expect(capped.transactions.map((h) => h.merchant)).toEqual(['Zephyr 6', 'Zephyr 5', 'Zephyr 4', 'Zephyr 3', 'Zephyr 2'])
})

/** Decision 70's condition: no answer tells the user what to do. Whole words. */
function instructionsIn(text: string): string[] {
  const lower = text.toLowerCase()
  return STEWARD.STEWARD_INSTRUCTION_WORDS.filter((w) => new RegExp(`\\b${w}\\b`).test(lower))
}

/** Every piece of text in a source file — JSX text, string and template
 *  literals — read from the syntax tree with whitespace collapsed, so copy
 *  wrapped over several lines is read whole. Imports are skipped. */
function copyIn(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(resolve(file), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const out: string[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      const text = node.text.replace(/\s+/g, ' ').trim()
      if (text !== '') out.push(text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return out
}

test('N10 the data module’s answer copy carries no instruction (Decision 70)', () => {
  // Every string the Steward says, but not the keyword table, the user’s own
  // questions, or the instruction list itself.
  const said = [
    STEWARD.STEWARD_GREETING,
    STEWARD.STEWARD_SUBTITLE,
    STEWARD.STEWARD_DISCLOSURE,
    STEWARD.STEWARD_REFUSAL,
    STEWARD.STEWARD_ALLOCATION_LABEL,
    STEWARD.STEWARD_IDEAS_LABEL,
    STEWARD.STEWARD_IDEA_EMERGENCY.title,
    STEWARD.STEWARD_IDEA_EMERGENCY.subtitle,
    STEWARD.STEWARD_IDEA_ACADEMY,
    STEWARD.STEWARD_ADVISER_LINE,
    STEWARD.STEWARD_SEARCH_INTRO,
    ...Object.values(STEWARD.STEWARD_SEARCH_GROUPS),
    STEWARD.stewardFallback('zzz'),
    STEWARD.STEWARD_BUDGETS_LINK,
    STEWARD.STEWARD_INCREASE_INTRO,
    STEWARD.STEWARD_ILLUSTRATION_NOTE,
    STEWARD.STEWARD_SUGGESTIONS_LABEL,
    ...Object.values(STEWARD_ANSWERS),
  ]
  for (const text of said) expect(instructionsIn(text), text).toEqual([])
  // And the sheet's own source copy (the parametrised sentences live there).
  const copy = copyIn('src/steward/StewardSheet.tsx')
  for (const text of copy) expect(instructionsIn(text), text).toEqual([])
  // And the scan reaches copy that wraps over lines, on branches the seed never renders.
  for (const wrapped of ['so there is no rate to project from.', 'Nothing was added from', '. Nothing was spent from']) {
    expect(copy.some((text) => text.includes(wrapped)), wrapped).toBe(true)
  }
})

/* ── Browser ───────────────────────────────────────────────────────────────── */

const FAB = (page: Page) => page.getByRole('button', { name: 'Open Monarch Steward' })
const SHEET = (page: Page) => page.getByRole('dialog', { name: 'Monarch Steward' })
const historyIndex = (page: Page) => page.evaluate(() => (history.state as { idx: number }).idx)
const thread = (page: Page) => page.getByRole('log', { name: 'Conversation with Monarch Steward' })
const composer = (page: Page) => page.getByRole('textbox', { name: 'Message Monarch Steward' })

async function openSteward(page: Page): Promise<void> {
  await FAB(page).click()
  await expect(SHEET(page)).toBeVisible()
}

async function ask(page: Page, text: string): Promise<void> {
  await composer(page).fill(text)
  await SHEET(page).getByRole('button', { name: 'Send' }).click()
}

const lastTurn = (page: Page) => page.locator('.mvp-steward__turn').last()
const lastAnswer = (page: Page) => lastTurn(page).locator('.mvp-steward__received')
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true })
const onTab = (page: Page, name: string) => expect(tab(page, name)).toHaveAttribute('aria-selected', 'true')
async function pickTab(page: Page, name: string): Promise<void> {
  await tab(page, name).click()
  await onTab(page, name)
}
const headerBack = (page: Page) => page.locator('.mn-header-default button').first()

for (const route of ['/', '/finance', '/more', '/academy']) {
  test(`B1 the FAB on ${route} opens the sheet over the screen, as one history entry, at the same path`, async ({ page }) => {
    await gotoRoute(page, route, 'light')
    const before = await historyIndex(page)
    await openSteward(page)
    expect(new URL(page.url()).pathname).toBe(route)
    expect(await historyIndex(page)).toBe(before + 1)
    await expect(page.getByRole('heading', { name: 'Hi, I’m your Steward' })).toBeVisible()
    await expect(page.getByText(STEWARD.STEWARD_DISCLOSURE)).toBeVisible()
    // Device Back closes it and leaves the screen exactly where it was.
    await page.goBack()
    await expect(SHEET(page)).toHaveCount(0)
    expect(new URL(page.url()).pathname).toBe(route)
    expect(await historyIndex(page)).toBe(before)
  })
}

for (const how of ['close', 'Escape', 'scrim'] as const) {
  test(`B2 ${how} closes the sheet by going back, and focus returns to the FAB and stays (400 ms)`, async ({ page }) => {
    await gotoRoute(page, '/', 'light')
    const before = await historyIndex(page)
    await FAB(page).focus()
    await page.keyboard.press('Enter')
    await expect(SHEET(page)).toBeVisible()
    if (how === 'close') await SHEET(page).getByRole('button', { name: 'Close' }).click()
    if (how === 'Escape') await page.keyboard.press('Escape')
    if (how === 'scrim') await page.mouse.click(187, 20)
    await expect(SHEET(page)).toHaveCount(0)
    expect(await historyIndex(page)).toBe(before)
    await expect(FAB(page)).toBeFocused()
    // Held, not merely reached: count every loss over a 400 ms window (R92-24).
    const losses = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          const fab = document.querySelector('.mvp-shell__fab')!
          let lost = 0
          fab.addEventListener('focusout', () => (lost += 1))
          setTimeout(() => done(lost), 400)
        }),
    )
    expect(losses).toBe(0)
    await expect(FAB(page)).toBeFocused()
  })
}

test('B3 a chip’s text becomes the sent bubble, the answer is derived, and a clicked chip leaves focus on the thread', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  await expect(thread(page)).toHaveAttribute('aria-live', 'polite')
  const chip = page.getByRole('button', { name: 'Am I spending more than last month?' })
  await chip.click()
  const turn = page.locator('.mvp-steward__turn').last()
  await expect(turn.locator('.mn-chat-bubble--sent')).toHaveText('Am I spending more than last month?')
  await expect(turn.locator('.mvp-steward__received .mn-chat-bubble').first()).toHaveText(STEWARD_ANSWERS.spending)
  await expect(thread(page)).toBeFocused()
  // The welcome gives way to the thread; the drawn follow-ups follow the answer.
  await expect(page.getByRole('heading', { name: 'Hi, I’m your Steward' })).toHaveCount(0)
  await expect(turn.getByRole('button', { name: 'View my transactions' })).toBeVisible()
  await expect(turn.getByRole('button', { name: 'How do I reduce this?' })).toBeVisible()
})

test('B4 typed text: a match answers, a search finds the user’s own records, a miss gets the honest fallback', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  await ask(page, 'how is my budget')
  const last = () => page.locator('.mvp-steward__turn').last()
  await expect(last().locator('.mvp-steward__received .mn-chat-bubble').first()).toHaveText(STEWARD_ANSWERS.budgets)
  await expect(composer(page)).toBeFocused()
  await expect(composer(page)).toHaveValue('')
  await ask(page, 'Bi')
  await expect(last().locator('.mvp-steward__received .mn-chat-bubble').first()).toHaveText(STEWARD_ANSWERS.search)
  await ask(page, 'zzz')
  await expect(last().locator('.mvp-steward__received .mn-chat-bubble').first()).toHaveText(STEWARD_ANSWERS.fallback)
  // The fallback's chips ask the question they name.
  await last().getByRole('button', { name: 'Where did most of my money go this week?' }).click()
  await expect(last().locator('.mvp-steward__received .mn-chat-bubble').first()).toHaveText(STEWARD_ANSWERS.week)
  // An empty composer sends nothing.
  await expect(SHEET(page).getByRole('button', { name: 'Send' })).toBeDisabled()
  expect(await page.locator('.mvp-steward__turn').count()).toBe(4)
})

test('B5 the investment question is refused, with the real allocation, two own-money rows and a plain adviser line', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  await ask(page, STEWARD_INVEST_QUESTION)
  const bubble = page.locator('.mvp-steward__turn').last().locator('.mvp-steward__received .mn-chat-bubble').first()
  await expect(bubble).toHaveText(STEWARD_ANSWERS.refusal)
  await expect(bubble.getByRole('button')).toHaveCount(2)
  // Decision 73 = X: the adviser line is a sentence, not a control.
  await expect(bubble.getByText(STEWARD.STEWARD_ADVISER_LINE)).toBeVisible()
  await expect(bubble.getByRole('button', { name: /adviser|advisor/i })).toHaveCount(0)
  await expect(bubble.getByRole('link')).toHaveCount(0)
  // Decision 72 = U: no ETF and no dollar-cost-averaging rows.
  await expect(bubble).not.toContainText('ETF')
  await expect(bubble).not.toContainText('dollar-cost')
})

test('B6 the thread survives navigation and closing the sheet; a reload clears it (Decision 66)', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  await page.getByRole('button', { name: 'How is my budget looking so far?' }).click()
  await expect(page.locator('.mvp-steward__turn')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)
  // Through the app's own controls to another screen, and the thread is there.
  await page.locator('.mvp-shell__nav').getByRole('button', { name: 'Finance' }).click()
  await expect(page).toHaveURL(/\/finance$/)
  await openSteward(page)
  await expect(page.locator('.mvp-steward__turn .mn-chat-bubble--sent')).toHaveText(['How is my budget looking so far?'])
  // A destination inside the sheet keeps it too.
  await page.getByRole('link', { name: 'Open Budgets' }).click()
  await expect(SHEET(page)).toHaveCount(0)
  await expect(page.getByRole('tab', { name: 'Budget' })).toHaveAttribute('aria-selected', 'true')
  await openSteward(page)
  await expect(page.locator('.mvp-steward__turn .mn-chat-bubble--sent')).toHaveText(['How is my budget looking so far?'])
  await page.getByRole('button', { name: 'Close' }).click()
  await page.reload()
  await page.waitForSelector('#root[data-store]')
  await openSteward(page)
  await expect(page.locator('.mvp-steward__turn')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Hi, I’m your Steward' })).toBeVisible()
})

test('B7 a reload with the sheet open reopens it empty, and Back still closes it', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  const before = await historyIndex(page)
  await openSteward(page)
  await page.getByRole('button', { name: 'Where did most of my money go this week?' }).click()
  await page.reload()
  await page.waitForSelector('#root[data-store]')
  await expect(SHEET(page)).toBeVisible()
  await expect(page.locator('.mvp-steward__turn')).toHaveCount(0)
  await page.goBack()
  await expect(SHEET(page)).toHaveCount(0)
  expect(await historyIndex(page)).toBe(before)
})

test('B8 "View my transactions" opens the Transactions tab; Back lands on the screen under the sheet', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  const before = await historyIndex(page)
  await openSteward(page)
  await page.getByRole('button', { name: 'Am I spending more than last month?' }).click()
  await page.getByRole('button', { name: 'View my transactions' }).click()
  await expect(page).toHaveURL(/\/finance$/)
  await expect(SHEET(page)).toHaveCount(0)
  await expect(page.getByRole('tab', { name: 'Transactions' })).toHaveAttribute('aria-selected', 'true')
  expect(await historyIndex(page)).toBe(before + 1)
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expect(SHEET(page)).toHaveCount(0)
})

test('B9 on /finance, a Finance destination switches the tab in place (R116-10), and Back returns to the tab under the sheet', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await pickTab(page, 'Plans')
  await openSteward(page)
  await ask(page, 'Am I spending more than last month?')
  await lastTurn(page).getByRole('button', { name: 'View my transactions' }).click()
  await expect(SHEET(page)).toHaveCount(0)
  await onTab(page, 'Transactions')
  await page.goBack()
  await onTab(page, 'Plans')
  await expect(SHEET(page)).toHaveCount(0)
  // The tab in force replaces the one this entry already carries.
  await pickTab(page, 'Receipts')
  await openSteward(page)
  await ask(page, 'how is my budget')
  await lastTurn(page).getByRole('link', { name: 'Open Budgets' }).click()
  await expect(SHEET(page)).toHaveCount(0)
  await onTab(page, 'Budget')
  await page.goBack()
  await onTab(page, 'Receipts')
  await expect(SHEET(page)).toHaveCount(0)
})

test('B9 on /, Back from a Steward destination returns to the Crypto tab under the sheet', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await pickTab(page, 'Crypto')
  await openSteward(page)
  await ask(page, 'Am I spending more than last month?')
  await lastTurn(page).getByRole('button', { name: 'View my transactions' }).click()
  await expect(page).toHaveURL(/\/finance$/)
  await onTab(page, 'Transactions')
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await onTab(page, 'Crypto')
  await expect(SHEET(page)).toHaveCount(0)
})

test('B9 on /academy, Back from a Steward destination returns to the Wealth Wisdom tab under the sheet', async ({ page }) => {
  await gotoRoute(page, '/academy', 'light')
  await pickTab(page, 'Wealth Wisdom')
  await openSteward(page)
  await ask(page, STEWARD_INVEST_QUESTION)
  await page.getByRole('button', { name: /Increase emergency savings/ }).click()
  await expect(page).toHaveURL(/\/finance\/plans\/goals\/goal-emergency-funds$/)
  // Drawn before Back, or the Academy is never left (see `leaveBy` below).
  await expect(page.locator('.mvp-goal-detail')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/academy$/)
  await onTab(page, 'Wealth Wisdom')
  await expect(SHEET(page)).toHaveCount(0)
})

test('B10 the refusal’s rows open the Emergency Funds goal and Academy’s Wealth Wisdom tab', async ({ page }) => {
  await gotoRoute(page, '/academy', 'light')
  await expect(page.getByRole('tab', { name: 'App Guide' })).toHaveAttribute('aria-selected', 'true')
  await openSteward(page)
  await ask(page, STEWARD_INVEST_QUESTION)
  await page.getByRole('button', { name: /Learn more in Monarch Academy/ }).click()
  // The route already under the sheet: remounted on the requested tab.
  await expect(page).toHaveURL(/\/academy$/)
  await expect(page.getByRole('tab', { name: 'Wealth Wisdom' })).toHaveAttribute('aria-selected', 'true')
  await openSteward(page)
  await page.getByRole('button', { name: /Increase emergency savings/ }).click()
  await expect(page).toHaveURL(/\/finance\/plans\/goals\/goal-emergency-funds$/)
})

test('B11 search results open what they name; an undrawn topic says "Coming soon."', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  await ask(page, 'Bi')
  await page.getByRole('button', { name: /^Bitcoin/ }).click()
  await expect(page).toHaveURL(/\/finance\/holding\/wallet-marg$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await openSteward(page)
  await ask(page, 'Aeon')
  await page.locator('.mvp-steward__turn').last().getByRole('button', { name: /^Aeon Big/ }).click()
  await expect(page.getByRole('dialog', { name: 'Transaction details' })).toBeVisible()
  await page.goBack()
  await openSteward(page)
  await ask(page, 'fraud')
  await page.locator('.mvp-steward__turn').last().getByRole('button', { name: 'Fraud Protection' }).click()
  await expect(SHEET(page)).toHaveCount(0)
  await expect(page.getByRole('status').filter({ hasText: 'Coming soon.' })).toBeVisible()
})

test('B12 Decision 70: no rendered answer tells the user what to do', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  // A goal as Add New makes one (auto-save off, nothing added yet): the "no rate
  // to project" answer, which the seed alone never renders.
  await pickTab(page, 'Plans')
  await page.locator('.mvp-plans__section').first().getByRole('link', { name: 'Add New' }).click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Goal Name').fill('New Phone')
  await form.getByLabel('Target Amount (RM)').fill('5000.00')
  await form.getByLabel('Target date').fill('2027-05-30')
  await form.getByRole('button', { name: 'Save Goal' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await openSteward(page)
  const questions = [
    'Am I spending more than last month?',
    'How do I reduce this?',
    'Where did most of my money go this week?',
    'How is my budget looking so far?',
    'Will I reach my savings goal at this rate?',
    'What happens if I increase my monthly savings?',
  ]
  for (const q of questions) await ask(page, q)
  await page.getByRole('button', { name: '+RM 250.00 a month' }).click()
  for (const typed of [STEWARD_INVEST_QUESTION, 'Bi', 'zzz']) await ask(page, typed)
  const answers = await page.locator('.mvp-steward__received').allTextContents()
  expect(answers).toHaveLength(questions.length + 4)
  for (const text of answers) expect(instructionsIn(text), text).toEqual([])
  expect(answers.join(' ').replace(/\s+/g, ' ')).toContain('so there is no rate to project from.')
})

test('N11 R116-14: sentences and shares print whole percent, the allocation one decimal, halves away from zero', () => {
  expect([12.5, -12.5, 2.5, 0.5, -26.65, 87.469, 0].map(formatPercentWhole)).toEqual([
    '13%', '13%', '3%', '1%', '27%', '87%', '0%',
  ])
  expect([31.1825, 0.25, -2.25, 3, 0].map(formatPercentTenth)).toEqual(['31.2%', '0.3%', '2.3%', '3.0%', '0.0%'])
  // The seed: the derivations stay unrounded (N4, N5, N8); only the print rounds.
  const c = spendingComparison(TRANSACTIONS)!
  expect(formatPercentWhole(c.pct!)).toBe('27%')
  expect(c.categories.map((x) => formatPercentWhole(x.pct!))).toEqual(['0%', '0%', '24%', '72%'])
  expect(topCategoryInWindow(TRANSACTIONS)!.categories.map((x) => formatPercentWhole(x.share))).toEqual(['87%', '13%'])
  expect(allocation(HOLDINGS, CRYPTO_HOLDINGS, GOALS).slices.map((s) => formatPercentTenth(s.share))).toEqual([
    '31.2%', '20.5%', '22.3%', '10.8%', '8.9%', '2.5%', '0.4%', '3.3%',
  ])
})

test('B14 R116-14: the rows and the legend print at that precision; a holding’s change keeps its own', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  const last = () => page.locator('.mvp-steward__turn').last()
  await page.getByRole('button', { name: 'Am I spending more than last month?' }).click()
  await expect(last().locator('.mn-trend__label')).toHaveText(['0%', '0%', '24%', '72%'])
  await ask(page, 'Where did most of my money go this week?')
  await expect(last().locator('.mvp-steward__sub')).toHaveText(['87% of the week', '13% of the week'])
  await ask(page, STEWARD_INVEST_QUESTION)
  await expect(last().locator('.mvp-steward__legend-value')).toContainText([
    '31.2% •', '20.5% •', '22.3% •', '10.8% •', '8.9% •', '2.5% •', '0.4% •', '3.3% •',
  ])
  await ask(page, 'Bi')
  await expect(last().locator('.mn-trend__label')).toHaveText(['+10.2%'])
})

test('B13 R116-16: the composer placeholder fits whole at 375', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  expect(page.viewportSize()!.width).toBe(375)
  await openSteward(page)
  await expect(composer(page)).toHaveAttribute('placeholder', STEWARD.STEWARD_PLACEHOLDER)
  await page.evaluate(() => document.fonts.ready)
  const [text, room] = await composer(page).evaluate((input: HTMLInputElement) => {
    const style = getComputedStyle(input, '::placeholder')
    const probe = document.createElement('span')
    probe.style.font = style.font
    probe.style.letterSpacing = style.letterSpacing
    probe.style.position = 'absolute'
    probe.style.whiteSpace = 'pre'
    probe.textContent = input.placeholder
    document.body.appendChild(probe)
    const width = probe.getBoundingClientRect().width
    probe.remove()
    const box = getComputedStyle(input)
    return [width, input.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight)]
  })
  expect(room).toBeGreaterThan(0)
  expect(text, 'the placeholder’s width against the input’s content box').toBeLessThanOrEqual(room)
})

test('B15 R116-18: Tab reaches "Open Budgets", which names its route and opens it in-app', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  await ask(page, 'how is my budget')
  const link = SHEET(page).getByRole('link', { name: 'Open Budgets' })
  await expect(link).toHaveAttribute('href', '/finance')
  // From the composer, Tab (the sheet traps it) reaches the link.
  await expect(composer(page)).toBeFocused()
  let reached = false
  for (let i = 0; i < 12 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await link.evaluate((a) => a === document.activeElement)
  }
  expect(reached, 'Tab reaches "Open Budgets"').toBe(true)
  await page.keyboard.press('Enter')
  await expect(SHEET(page)).toHaveCount(0)
  await expect(page).toHaveURL(/\/finance$/)
  await expect(page.getByRole('tab', { name: 'Budget' })).toHaveAttribute('aria-selected', 'true')
  // Handled in-app, not a page load: the thread is still there.
  await openSteward(page)
  await expect(page.locator('.mvp-steward__turn')).toHaveCount(1)
})

test('B16 opening and closing the sheet leaves the screen under it as it was: same tab, same state, not redrawn', async ({ page }) => {
  // A redrawn screen is a new element, so a mark set on it is lost.
  const mark = (screen: string) => page.locator(screen).evaluate((el) => el.setAttribute('data-kept', 'yes'))
  const marked = (screen: string) => expect(page.locator(screen)).toHaveAttribute('data-kept', 'yes')
  const openAndClose = async (screen: string, how: 'close' | 'Escape' | 'scrim' | 'Back') => {
    await mark(screen)
    await openSteward(page)
    await marked(screen)
    if (how === 'close') await SHEET(page).getByRole('button', { name: 'Close' }).click()
    if (how === 'Escape') await page.keyboard.press('Escape')
    if (how === 'scrim') await page.mouse.click(187, 20)
    if (how === 'Back') await page.goBack()
    await expect(SHEET(page)).toHaveCount(0)
    await marked(screen)
  }

  await gotoRoute(page, '/finance', 'light')
  await pickTab(page, 'Transactions')
  const search = page.getByRole('textbox', { name: 'Search transactions' })
  await search.fill('Aeon')
  for (const how of ['close', 'Escape', 'scrim', 'Back'] as const) {
    await openAndClose('.mvp-finance', how)
    await onTab(page, 'Transactions')
    await expect(search).toHaveValue('Aeon')
  }
  // The same on a screen the Steward itself redrew (R116-10).
  await openSteward(page)
  await ask(page, 'how is my budget')
  await lastTurn(page).getByRole('link', { name: 'Open Budgets' }).click()
  await onTab(page, 'Budget')
  await pickTab(page, 'Plans')
  await openAndClose('.mvp-finance', 'close')
  await onTab(page, 'Plans')

  await gotoRoute(page, '/', 'light')
  await pickTab(page, 'Crypto')
  await openAndClose('.mvp-home', 'close')
  await onTab(page, 'Crypto')

  await gotoRoute(page, '/academy', 'light')
  await pickTab(page, 'Wealth Wisdom')
  const chip = page.locator('.mvp-academy__chips').getByRole('button', { name: 'Crypto' })
  await chip.click()
  await expect(chip).toHaveAttribute('aria-pressed', 'true')
  await openAndClose('.mvp-academy', 'close')
  await onTab(page, 'Wealth Wisdom')
  await expect(chip).toHaveAttribute('aria-pressed', 'true')
})

test('B17 the Academy opened directly still goes Back to Home after the sheet', async ({ page }) => {
  await gotoRoute(page, '/academy', 'light')
  await pickTab(page, 'Wealth Wisdom')
  await openSteward(page)
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)
  await headerBack(page).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.mvp-home')).toBeVisible()
  expect(await historyIndex(page)).toBe(0)
})

test('B18 an Academy destination’s Back returns to the tab it was left from, not the tab the sheet was opened over', async ({ page }) => {
  await gotoRoute(page, '/academy', 'light')
  await pickTab(page, 'Wealth Wisdom')
  await openSteward(page)
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)
  await pickTab(page, 'App Guide')
  await page.getByRole('button', { name: 'See budgets' }).click()
  await onTab(page, 'Budget')
  await page.goBack()
  await expect(page).toHaveURL(/\/academy$/)
  await onTab(page, 'App Guide')
})

test('B19 a new question reads the data as it is now, after writes through the app’s own controls', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  // Later than the newest seeded row, so the send below becomes the date anchor.
  await page.clock.setFixedTime(new Date('2026-09-13T10:00:00+08:00'))
  const sent = row({ id: 'sent', occurredAt: '2026-09-13T10:00:00', amount: -10 })
  const after = spendingComparison([...TRANSACTIONS, sent])!
  const spentAfter = `${formatMyr(after.current.spent)} from ${formatPeriod(after.current.from, after.current.to, 2026)}`
  // Asked before any write too, so a stale reading would have something to repeat.
  await openSteward(page)
  await ask(page, 'Am I spending more than last month?')
  await expect(lastAnswer(page)).toContainText(`${formatMyr(686.09)} from `)
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)

  // 1. A send: a ledger row, and Main's balance.
  await page.locator('.mvp-shell__nav').getByRole('button', { name: 'Transfer' }).click()
  await page.getByRole('dialog', { name: 'Transfer' }).getByRole('button', { name: /^Send/ }).click()
  await page.locator('.mvp-transfer__list > li', { hasText: 'Aeon Big' }).getByRole('button').click()
  await page.getByRole('combobox', { name: 'Transfer Amount' }).fill('10.00')
  await page.getByRole('button', { name: 'Transfer money' }).click()
  await page.getByRole('dialog', { name: 'Review transfer' }).getByRole('button', { name: 'Transfer now' }).click()
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page).toHaveURL(/\/$/)
  await openSteward(page)
  await ask(page, 'Am I spending more than last month?')
  await expect(lastAnswer(page)).toContainText(spentAfter)
  await ask(page, STEWARD_INVEST_QUESTION)
  await expect(lastAnswer(page)).toContainText(formatMyr(netWorth(HOLDINGS, CRYPTO_HOLDINGS, GOALS) - 10))
  await expect(lastAnswer(page)).toContainText(formatMyr(42978.59 - 10))
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)

  // 2. A deleted budget — a write that changes nothing but the budgets.
  await page.locator('.mvp-shell__nav').getByRole('button', { name: 'Finance' }).click()
  await pickTab(page, 'Budget')
  await page.getByRole('button', { name: 'Details for Entertainment' }).click()
  await page.getByRole('link', { name: 'Edit' }).click()
  await page.getByRole('dialog', { name: 'Edit Budget' }).getByRole('button', { name: 'Delete budget' }).click()
  await page.getByRole('dialog', { name: 'Delete budget?' }).getByRole('button', { name: 'Delete' }).click()
  await onTab(page, 'Budget')
  await openSteward(page)
  await ask(page, 'how is my budget')
  await expect(lastAnswer(page)).toContainText('Monthly Budget')
  await expect(lastAnswer(page)).not.toContainText('Entertainment')
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)

  // 3. Auto-save switched off — a write that changes nothing but the goals.
  const [bali] = GOALS
  const off = goalProjection({ ...bali, autoSave: { ...bali.autoSave, isEnabled: false } }, [...TRANSACTIONS, sent])
  expect(off.rate.source).toBe('average')
  await pickTab(page, 'Plans')
  await page.locator('.mvp-plans__goals > li', { hasText: bali.name }).getByRole('button').click()
  await page.locator('.mvp-goal-detail__autosave .mn-toggle').click()
  await expect(page.locator('.mvp-goal-detail__autosave [role="switch"]')).toHaveAttribute('aria-checked', 'false')
  await headerBack(page).click()
  await onTab(page, 'Plans')
  await openSteward(page)
  await ask(page, 'Will I reach my savings goal at this rate?')
  await expect(lastAnswer(page)).toContainText(`At your average of ${formatMyr((off.rate as { monthly: number }).monthly)} a month`)
  await expect(lastAnswer(page)).not.toContainText('your auto-save of')
})

/* ── A written tab stays in step with the tab in force ─────────────────────── */

const bar = (page: Page, name: 'Home' | 'Finance') => page.locator('.mvp-shell__nav').getByRole('button', { name })
const entryState = (page: Page) => page.evaluate(() => (history.state as { usr?: unknown }).usr ?? null)
/**
 * Leave by the bar and wait until that screen is DRAWN. The URL changes before
 * React has rendered: a Back pressed in between never unmounts the screen left,
 * which then keeps its tab whatever the history entry says.
 */
async function leaveBy(page: Page, name: 'Home' | 'Finance'): Promise<void> {
  await bar(page, name).click()
  await expect(page.locator(name === 'Home' ? '.mvp-home' : '.mvp-finance')).toBeVisible()
}
async function openAndEscape(page: Page): Promise<void> {
  await openSteward(page)
  await page.keyboard.press('Escape')
  await expect(SHEET(page)).toHaveCount(0)
}

test('B20 on /finance, Back after switching tabs shows the tab that was left, not the one the sheet was opened over', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await pickTab(page, 'Plans')
  await openAndEscape(page)
  await pickTab(page, 'Budget')
  await leaveBy(page, 'Home')
  await page.goBack()
  await expect(page).toHaveURL(/\/finance$/)
  await onTab(page, 'Budget')
})

test('B21 on /, Back after switching tabs shows the tab that was left, not the one the sheet was opened over', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await pickTab(page, 'Crypto')
  await openAndEscape(page)
  await pickTab(page, 'Accounts')
  await leaveBy(page, 'Finance')
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await onTab(page, 'Accounts')
})

test('B22 on /academy, returning to the entry shows the tab that was left, not the one the sheet was opened over', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await page.getByRole('link', { name: 'Explore' }).click()
  await pickTab(page, 'Wealth Wisdom')
  await openAndEscape(page)
  await pickTab(page, 'App Guide')
  await headerBack(page).click()
  await expect(page.locator('.mvp-home')).toBeVisible()
  await page.goForward()
  await expect(page).toHaveURL(/\/academy$/)
  await onTab(page, 'App Guide')
})

test('B23 after Settings, Back shows the tab that was left, not the one Settings was opened over', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await pickTab(page, 'Crypto')
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page).toHaveURL(/\/settings$/)
  await expect(page.locator('.mvp-home')).toHaveCount(0)
  await headerBack(page).click()
  await onTab(page, 'Crypto')
  await pickTab(page, 'Accounts')
  await leaveBy(page, 'Finance')
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await onTab(page, 'Accounts')
})

test('B24 on the recipient picker, Back shows the tab that was left, not the one a Send opened it on', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await pickTab(page, 'Crypto')
  await page.locator('.mvp-balance-card').getByRole('button', { name: 'Send' }).click()
  await onTab(page, 'Crypto')
  await pickTab(page, 'Bank')
  await page.locator('.mvp-transfer__list > li', { hasText: 'Aeon Big' }).getByRole('button').click()
  await expect(page.locator('.mvp-send')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/transfer$/)
  await onTab(page, 'Bank')
})

test('B25 an older entry reached by Back, with the screen still mounted, takes the tab being shown', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await pickTab(page, 'Plans')
  await openAndEscape(page)
  // The bar's own item pushes a second entry for the screen already showing.
  await bar(page, 'Finance').click()
  await expect.poll(() => historyIndex(page)).toBe(1)
  await pickTab(page, 'Budget')
  await page.goBack()
  await expect.poll(() => historyIndex(page)).toBe(0)
  await onTab(page, 'Budget')
  await expect.poll(() => entryState(page)).toEqual({ financeTab: 'budget' })
  await leaveBy(page, 'Home')
  await page.goBack()
  await onTab(page, 'Budget')
})

test('B26 an entry that names no tab is left alone: switching tabs writes nothing there', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  for (const name of ['Budget', 'Plans', 'Overview']) {
    await pickTab(page, name)
    expect(await entryState(page), name).toBeNull()
  }
  // The recipient picker opened directly still knows it was: Back goes Home.
  await gotoRoute(page, '/transfer', 'light')
  await pickTab(page, 'Crypto')
  expect(await entryState(page)).toBeNull()
  await headerBack(page).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.mvp-home')).toBeVisible()
})

test('B27 keeping the tab in step replaces the entry: nothing else in it changes and the screen is not redrawn', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await openSteward(page)
  await ask(page, 'how is my budget')
  await lastTurn(page).getByRole('link', { name: 'Open Budgets' }).click()
  await onTab(page, 'Budget')
  const before = (await entryState(page)) as { financeTab: string; stewardVisit: number }
  expect(before.financeTab).toBe('budget')
  expect(before.stewardVisit).toBeGreaterThan(0)
  const index = await historyIndex(page)
  const length = await page.evaluate(() => history.length)
  await page.locator('.mvp-finance').evaluate((el) => el.setAttribute('data-kept', 'yes'))
  await pickTab(page, 'Plans')
  await expect.poll(() => entryState(page)).toEqual({ ...before, financeTab: 'plans' })
  await expect(page.locator('.mvp-finance')).toHaveAttribute('data-kept', 'yes')
  expect(await historyIndex(page)).toBe(index)
  expect(await page.evaluate(() => history.length)).toBe(length)
})

/* ── Gate 117: a tapped chip opens no keyboard (R117-1), and readable suggestion chips (Decision 76 = B) ── */

/** Every way a chip is met: on the welcome, under an answer, under the fallback, and Q5's amounts. */
const CHIP_FAMILIES = [
  { family: 'welcome', typed: null, chip: 'How is my budget looking so far?' },
  { family: 'follow-up', typed: 'Am I spending more than last month?', chip: 'How do I reduce this?' },
  { family: 'fallback', typed: 'zzz', chip: 'Where did most of my money go this week?' },
  { family: 'amount', typed: 'What happens if I increase my monthly savings?', chip: '+RM 250.00 a month' },
] as const
type ChipFamily = (typeof CHIP_FAMILIES)[number]

const TEXT_FIELDS = 'input, textarea, select, [contenteditable]'
const turns = (page: Page) => page.locator('.mvp-steward__turn')
const suggestions = (within: Locator) => within.getByRole('group', { name: 'Suggested questions' })

/**
 * Opens the sheet, asks the family's opening question if it has one, and returns its chip and the turn count. The
 * question is typed, or (`'chip'`) tapped on the welcome. The keyboard tests must not type first where they can avoid
 * it: a typed send already asks for the composer, so it would pass for a chip whose activation was never read. The
 * fallback exists only after a typed miss, so it is always typed.
 */
async function chipFor(page: Page, f: ChipFamily, opener: 'typed' | 'chip' = 'typed'): Promise<{ chip: Locator; count: number }> {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  if (f.typed !== null && opener === 'chip' && f.family !== 'fallback') {
    await SHEET(page).getByRole('button', { name: f.typed, exact: true }).tap()
    await expect(thread(page)).toBeFocused()
  } else if (f.typed !== null) {
    await ask(page, f.typed)
    await expect(composer(page)).toBeFocused()
  }
  const chip = SHEET(page).getByRole('button', { name: f.chip, exact: true })
  await expect(chip).toHaveCount(1)
  return { chip, count: await turns(page).count() }
}

/** The chip was really activated: one more turn, headed by the chip's own words. */
async function asked(page: Page, label: string, before: number): Promise<void> {
  await expect(turns(page)).toHaveCount(before + 1)
  await expect(lastTurn(page).locator('.mn-chat-bubble--sent')).toHaveText(label)
}

/** Records every text field that takes focus from now on: on a phone even a passing focus opens the keyboard. */
async function watchTextFocus(page: Page): Promise<void> {
  await page.evaluate((fields) => {
    const seen: string[] = []
    ;(window as unknown as { textFocus: string[] }).textFocus = seen
    document.addEventListener(
      'focusin',
      (event) => {
        const el = event.target as Element
        if (el.matches(fields)) seen.push(el.getAttribute('aria-label') ?? el.tagName)
      },
      true,
    )
  }, TEXT_FIELDS)
}
const textFocusSeen = (page: Page) => page.evaluate(() => (window as unknown as { textFocus: string[] }).textFocus)

/** Held, not merely reached (R92-24): no loss of focus from the target over 400 ms, and it still has it. */
async function heldFor400ms(target: Locator): Promise<void> {
  await expect(target).toBeFocused()
  const losses = await target.evaluate(
    (el) =>
      new Promise<number>((done) => {
        let lost = 0
        el.addEventListener('focusout', () => (lost += 1))
        setTimeout(() => done(lost), 400)
      }),
  )
  expect(losses).toBe(0)
  await expect(target).toBeFocused()
}

for (const f of CHIP_FAMILIES) {
  for (const how of ['tap', 'click'] as const) {
    test(`B28 a ${how} on a ${f.family} chip opens no keyboard: no text field takes focus, and the thread holds it`, async ({ page }) => {
      const { chip, count } = await chipFor(page, f)
      await watchTextFocus(page)
      if (how === 'tap') await chip.tap()
      else await chip.click()
      await asked(page, f.chip, count)
      await heldFor400ms(thread(page))
      expect(await textFocusSeen(page)).toEqual([])
      expect(await page.evaluate((fields) => document.activeElement!.matches(fields), TEXT_FIELDS)).toBe(false)
    })
  }

  for (const key of ['Enter', 'Space'] as const) {
    test(`B29 ${key} on a ${f.family} chip puts focus in the composer and holds it`, async ({ page }) => {
      const { chip, count } = await chipFor(page, f, 'chip')
      await chip.focus()
      await page.keyboard.press(key)
      await asked(page, f.chip, count)
      await heldFor400ms(composer(page))
    })
  }
}

test('B30 a typed send keeps focus in the composer, by Enter and by the Send button, after a tapped chip too', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  // A tapped chip before each typed send, so the send has to take focus back.
  await SHEET(page).getByRole('button', { name: 'How is my budget looking so far?' }).tap()
  await heldFor400ms(thread(page))
  await composer(page).tap()
  await composer(page).fill('zzz')
  await composer(page).press('Enter')
  await expect(turns(page)).toHaveCount(2)
  await heldFor400ms(composer(page))
  await SHEET(page).getByRole('button', { name: 'Where did most of my money go this week?' }).tap()
  await heldFor400ms(thread(page))
  await composer(page).tap()
  await composer(page).fill('Bi')
  await SHEET(page).getByRole('button', { name: 'Send' }).tap()
  await expect(turns(page)).toHaveCount(4)
  await heldFor400ms(composer(page))
})

test('B31 the thread draws no ring, even when a chip a keyboard had focused is then clicked', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  const chip = SHEET(page).getByRole('button', { name: 'Am I spending more than last month?' })
  await page.keyboard.press('Tab')
  await expect(chip).toBeFocused()
  await chip.click()
  await expect(thread(page)).toBeFocused()
  const ring = await thread(page).evaluate((el) => [el.matches(':focus-visible'), getComputedStyle(el).outlineStyle])
  // The platform carries the keyboard's focus-visible onto the thread; the style still draws nothing.
  expect(ring).toEqual([true, 'none'])
})

test('B32 Decision 76: suggestions are tinted blue chips under the reply, at the end, in one group "Suggested questions"', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await openSteward(page)
  // The welcome keeps its own chips and is not a suggestion group.
  await expect(page.locator('.mvp-steward__welcome .mn-prompt-chip--tinted.mn-prompt-chip--fill')).toHaveCount(5)
  await expect(page.locator('.mvp-steward__welcome .mn-prompt-chip--green')).toHaveCount(2)
  await expect(suggestions(SHEET(page))).toHaveCount(0)
  const amounts = ['+RM 100.00 a month', '+RM 250.00 a month', '+RM 500.00 a month']
  const six = [...STEWARD.STEWARD_QUESTION_GROUPS.flatMap((g) => g.questions), STEWARD.STEWARD_REDUCE_QUESTION].map((q) => q.label)
  expect(six).toHaveLength(6)
  const check = async (expected: string[]) => {
    const turn = lastTurn(page)
    const group = suggestions(turn)
    await expect(group).toHaveCount(1)
    await expect(group.getByRole('button')).toHaveText(expected)
    // Every chip of the turn is in the group, and none is inside a bubble.
    await expect(turn.locator('.mn-prompt-chip')).toHaveCount(expected.length)
    await expect(turn.locator('.mn-chat-bubble .mn-prompt-chip')).toHaveCount(0)
    for (const chip of await group.getByRole('button').all()) {
      await expect(chip).toHaveClass(/(^| )mn-prompt-chip--tinted( |$)/)
      await expect(chip).toHaveClass(/(^| )mn-prompt-chip--blue( |$)/)
      await expect(chip).not.toHaveClass(/--(outline|fill)/)
    }
    // Below the reply, hugging their words, each ending where the turn ends.
    const edges = await turn.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const reply = el.querySelector('.mvp-steward__received')!.getBoundingClientRect()
      const chips = [...el.querySelectorAll('.mn-prompt-chip')].map((c) => ({ ...c.getBoundingClientRect().toJSON(), text: c.textContent! }))
      return {
        below: chips.every((c) => c.top >= reply.bottom),
        end: chips.map((c) => Math.round(Math.abs(box.right - c.right))),
        // A long question wraps at the full width; a short one stays as wide as its words.
        hug: chips.filter((c) => c.text.length < 25).every((c) => c.width < box.width - 1),
      }
    })
    expect(edges.below, 'every chip is below the reply').toBe(true)
    expect(edges.end).toEqual(expected.map(() => 0))
    expect(edges.hug, 'the chips hug their words').toBe(true)
  }
  const cases: [string, string[]][] = [
    ['Am I spending more than last month?', ['View my transactions', 'How do I reduce this?']],
    ['How do I reduce this?', ['View my transactions']],
    ['Where did most of my money go this week?', ['View my transactions']],
    ['Will I reach my savings goal at this rate?', ['What happens if I increase my monthly savings?']],
    ['zzz', six],
    ['What happens if I increase my monthly savings?', amounts],
  ]
  for (const [text, expected] of cases) {
    await ask(page, text)
    await check(expected)
  }
  // The amount answer offers the amounts again.
  await SHEET(page).getByRole('button', { name: '+RM 250.00 a month' }).click()
  await check(amounts)
  // Older turns: the fallback keeps its six (its sentence points at them); no other older turn keeps any.
  const older = turns(page).filter({ has: page.locator('.mn-chat-bubble--sent', { hasText: 'zzz' }) })
  await expect(suggestions(older).getByRole('button')).toHaveText(six)
  await expect(suggestions(SHEET(page))).toHaveCount(2)
})

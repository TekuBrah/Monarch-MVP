import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { DEFAULT_VIEWPORT, ROUTES, WALK, gotoRoute, gotoState, stateTitle } from './harness'
import { PAGE_HEADING_SELECTOR } from '../src/shell/routeFocus'
import { GOALS } from '../src/data/goals'
import { BUDGETS } from '../src/data/budgets'

/**
 * ─────────────────────── ROUTE-CHANGE FOCUS — Gate 123 ───────────────────────
 *
 * Decision 63; rulings R123-1 … R123-11 (`src/shell/routeFocus.ts`). No baseline:
 * focus is not a pixel (the heading draws no ring), so these tests assert where
 * focus lands, that it STAYS there over a 400 ms window (R92-24), and where Back
 * returns it — reading `history.state.idx` where an index is the claim (R103-17).
 *
 * Every walk state starts on a first load, where the hook does nothing, so the
 * visual walk cannot see this; and the walk presses no key. These tests are the
 * only place the behaviour is asserted.
 *
 * TAPS, NOT CLICKS, for the pointer cases: the harness device has touch, and a
 * phone is what the app is built for. The keyboard cases focus a control and
 * press Enter.
 * ─────────────────────────────────────────────────────────────────────────────
 */

test.use({ viewport: DEFAULT_VIEWPORT, hasTouch: true })

const BALI = GOALS.find((g) => g.id === 'goal-bali-trip')!
const MONTHLY = BUDGETS[0]

const heading = (page: Page) => page.locator(PAGE_HEADING_SELECTOR)
const headerBack = (page: Page) => page.locator('.mn-header-default__back').first()
const historyIndex = (page: Page) => page.evaluate(() => (history.state as { idx: number }).idx)
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true })
const navItem = (page: Page, name: string) => page.locator('.mvp-shell__nav').getByRole('button', { name })

/** Focus is on `target` and stays there across a 400 ms window (R92-24). */
async function expectHeld(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeFocused()
  await page.evaluate(() => {
    const el = document.activeElement!
    ;(window as unknown as { __losses: number }).__losses = 0
    el.addEventListener('focusout', () => {
      ;(window as unknown as { __losses: number }).__losses += 1
    })
  })
  await page.evaluate(() => new Promise<void>((done) => setTimeout(done, 400)))
  expect(await page.evaluate(() => (window as unknown as { __losses: number }).__losses), 'focus losses in the window').toBe(0)
  await expect(target).toBeFocused()
}

/** The heading is focused, held, and is the one `<h1>` with this text. */
async function expectHeading(page: Page, text: string | RegExp): Promise<void> {
  await expect(heading(page)).toHaveCount(1)
  await expect(heading(page)).toHaveText(text)
  await expectHeld(page, heading(page))
}

const atBody = (page: Page) => page.evaluate(() => document.activeElement === document.body)

async function onFinanceTab(page: Page, name: string): Promise<void> {
  await expect(page).toHaveURL(/\/finance$/)
  await expect(tab(page, name)).toHaveAttribute('aria-selected', 'true')
}

// ═════════════════════ T1 — a forward navigation, by tap ═════════════════════

const FORWARD: { name: string; start: string; go: (page: Page) => Promise<void>; heading: string | RegExp }[] = [
  { name: 'Home -> Settings (the avatar)', start: '/', go: (p) => p.getByRole('button', { name: 'Settings' }).tap(), heading: 'Settings' },
  { name: 'Home -> Finance (the nav bar)', start: '/', go: (p) => navItem(p, 'Finance').tap(), heading: 'Finance' },
  { name: 'Finance -> a holding card', start: '/finance', go: (p) => p.locator('.mn-card-balance').first().tap(), heading: /\S/ },
  {
    name: 'the Budget tab -> Details',
    start: '/finance',
    go: async (p) => {
      await tab(p, 'Budget').tap()
      await p.getByRole('button', { name: `Details for ${MONTHLY.name}` }).tap()
    },
    heading: MONTHLY.name,
  },
  {
    name: 'the Plans tab -> a goal card',
    start: '/finance',
    go: async (p) => {
      await tab(p, 'Plans').tap()
      await p.locator('.mn-card-goals').first().tap()
    },
    heading: BALI.name,
  },
  { name: 'the picker -> a recipient', start: '/transfer', go: (p) => p.locator('.mvp-transfer__list > li').first().getByRole('button').tap(), heading: 'Send money' },
  { name: 'Home -> the Academy (Explore)', start: '/', go: (p) => p.getByRole('link', { name: 'Explore' }).tap(), heading: 'Monarch Academy' },
  {
    name: 'an Academy tile -> the Transactions tab',
    start: '/academy',
    go: (p) => p.getByRole('button', { name: /Track Spending/ }).first().tap(),
    heading: 'Finance',
  },
]

for (const f of FORWARD) {
  test(`T1 ${f.name}: the new screen's heading takes focus and keeps it`, async ({ page }) => {
    await gotoRoute(page, f.start, 'light')
    await f.go(page)
    await expectHeading(page, f.heading)
  })
}

// ═════════════════════ T2 — by keyboard, and no ring ═════════════════════════

test('T2 a keyboard push focuses the heading, and the heading draws no outline', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await page.getByRole('button', { name: 'Settings' }).focus()
  await page.keyboard.press('Enter')
  await expectHeading(page, 'Settings')
  // After a key press Chromium matches :focus-visible on a scripted focus; the
  // heading must still paint nothing.
  await expect(heading(page)).toHaveCSS('outline-style', 'none')
})

test('T2 a screen\'s own heading draws no outline either (/more, the shell rule)', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await navItem(page, 'More').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/more$/)
  await expectHeading(page, 'More')
  await expect(heading(page)).toHaveCSS('outline-style', 'none')
})

// ═════════════════════ T3 — Back returns to the control that left ═══════════

test('T3 Back from Settings returns focus to the avatar', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  const avatar = page.getByRole('button', { name: 'Settings' })
  await avatar.tap()
  await expectHeading(page, 'Settings')
  await headerBack(page).tap()
  await expect(page).toHaveURL(/\/$/)
  await expectHeld(page, avatar)
})

test('T3 Back from the picker returns focus to the balance card\'s Send', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  const send = page.getByRole('button', { name: 'Send' }).first()
  await send.tap()
  await expectHeading(page, 'Send')
  await headerBack(page).tap()
  await expect(page).toHaveURL(/\/$/)
  await expectHeld(page, send)
})

test('T3 Back from Send money returns focus to the recipient row', async ({ page }) => {
  await gotoRoute(page, '/transfer', 'light')
  const row = page.locator('.mvp-transfer__list > li').nth(1).getByRole('button')
  const name = await row.textContent()
  await row.tap()
  await expectHeading(page, 'Send money')
  await headerBack(page).tap()
  await expect(page).toHaveURL(/\/transfer$/)
  await expectHeld(page, page.locator('.mvp-transfer__list > li').nth(1).getByRole('button'))
  expect(await page.evaluate(() => document.activeElement!.textContent)).toBe(name)
})

test('T3 Back from Select Token returns focus to the crypto contact', async ({ page }) => {
  await gotoRoute(page, '/transfer', 'light')
  await tab(page, 'Crypto').tap()
  const contact = page.locator('.mvp-transfer__list > li').nth(1).getByRole('button')
  const name = await contact.textContent()
  await contact.tap()
  await expectHeading(page, 'Select Token')
  await headerBack(page).tap()
  await expect(page).toHaveURL(/\/transfer$/)
  await expect(tab(page, 'Crypto')).toHaveAttribute('aria-selected', 'true')
  await expectHeld(page, page.locator('.mvp-transfer__list > li').nth(1).getByRole('button'))
  expect(await page.evaluate(() => document.activeElement!.textContent)).toBe(name)
})

test('T3 device Back from an Academy tile\'s destination returns focus to the tile', async ({ page }) => {
  await gotoRoute(page, '/academy', 'light')
  const tile = page.getByRole('button', { name: /Track Spending/ }).first()
  await tile.tap()
  await expectHeading(page, 'Finance')
  await page.goBack()
  await expect(page).toHaveURL(/\/academy$/)
  await expectHeld(page, tile)
})

test('T3 Forward after Back focuses the heading, not a stale control', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  const avatar = page.getByRole('button', { name: 'Settings' })
  await avatar.tap()
  await expectHeading(page, 'Settings')
  const settingsIndex = await historyIndex(page)
  // Use a control on Settings first (Gate 123 Phase B F3), so the Settings entry HAS a
  // recorded trigger: a Forward treated as a Back would return to it, not the heading.
  const theme = page.getByRole('radio', { name: /System/ })
  await theme.focus()
  await expect(theme).toBeFocused()
  await page.goBack()
  await expectHeld(page, avatar)
  await page.goForward()
  await expect(page).toHaveURL(/\/settings$/)
  expect(await historyIndex(page)).toBe(settingsIndex)
  await expectHeading(page, 'Settings')
})

// ═════════════════════ T4 — a trigger in the shell, not the screen ══════════

test('T4 Back to a screen left by the nav bar focuses its heading (the greeting)', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await navItem(page, 'Finance').tap()
  await expectHeading(page, 'Finance')
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  // Home's heading is the greeting (R123-2); the emoji is part of its text,
  // because the DS `greeting` prop takes a string (register 2bi).
  await expectHeading(page, /^Hi, Margaret/)
})

// ═════════════════════ T5–T7 — nothing moves before the user acts ═══════════

test('T5 a first load, a reload and a deep link leave focus on <body>', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  expect(await atBody(page), 'first load').toBe(true)
  await page.reload()
  await expect(page.locator('#root')).toHaveAttribute('data-store', /./)
  expect(await atBody(page), 'reload').toBe(true)
  await gotoRoute(page, `/finance/plans/goals/${BALI.id}`, 'light')
  await expect(heading(page)).toHaveText(BALI.name)
  expect(await atBody(page), 'deep link').toBe(true)
})

test('T7 an unknown id on a deep link redirects without moving focus', async ({ page }) => {
  await gotoRoute(page, '/finance/budget/no-such-budget', 'light')
  await onFinanceTab(page, 'Budget')
  await page.evaluate(() => new Promise<void>((done) => setTimeout(done, 400)))
  expect(await atBody(page)).toBe(true)
})

test.describe('a fresh device', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('T6 the guard\'s redirect to /welcome moves nothing', async ({ page }) => {
    await gotoRoute(page, '/finance', 'light')
    await expect(page).toHaveURL(/\/welcome$/)
    await page.evaluate(() => new Promise<void>((done) => setTimeout(done, 400)))
    expect(await atBody(page)).toBe(true)
  })
})

// ═════════════════════ T8, T12 — the send, the success page, View transaction

async function sendToRachum(page: Page): Promise<void> {
  await gotoRoute(page, '/transfer', 'light')
  await page.locator('.mvp-transfer__list > li', { hasText: 'Rachum Greene' }).getByRole('button').tap()
  await page.getByRole('combobox', { name: 'Transfer Amount' }).fill('1.00')
  await page.getByRole('button', { name: 'Transfer money' }).tap()
  await page.getByRole('dialog', { name: 'Review transfer' }).getByRole('button', { name: 'Transfer now' }).tap()
  await expect(page).toHaveURL(/\/transfer\/done\/txn-send-/)
}

test('T12 after Transfer now, the success page\'s heading takes focus', async ({ page }) => {
  await sendToRachum(page)
  await expectHeading(page, 'Transfer successful')
})

test('T8 View transaction: the detail sheet the ledger opens keeps focus (a dialog wins)', async ({ page }) => {
  await sendToRachum(page)
  // Count every focus that lands on a page heading from the tap on (Gate 123 Phase B F2):
  // without the dialog rule the shell's route focus takes "Finance" for a few ms before
  // the sheet takes it back, so the end state alone still reads right.
  await page.evaluate((selector) => {
    const w = window as unknown as { __headingFocus: number }
    w.__headingFocus = 0
    document.addEventListener(
      'focusin',
      (event) => {
        if ((event.target as Element).matches?.(selector)) w.__headingFocus += 1
      },
      true,
    )
  }, PAGE_HEADING_SELECTOR)
  await page.getByRole('button', { name: 'View transaction' }).tap()
  await onFinanceTab(page, 'Transactions')
  const sheet = page.getByRole('dialog', { name: 'Transaction details' })
  await expect(sheet).toBeVisible()
  await page.evaluate(() => new Promise<void>((done) => setTimeout(done, 400)))
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[aria-modal="true"]')))).toBe(true)
  expect(
    await page.evaluate(() => (window as unknown as { __headingFocus: number }).__headingFocus),
    'a page heading took focus while the sheet opened',
  ).toBe(0)
})

// ═════════════════════ T9 — a Steward destination ═══════════════════════════

const STEWARD = (page: Page) => page.getByRole('dialog', { name: 'Monarch Steward' })
async function askBudgets(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Open Monarch Steward' }).tap()
  await STEWARD(page).getByRole('button', { name: 'How is my budget looking so far?' }).tap()
}

test('T9 a Steward destination on another path focuses that screen\'s heading', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await askBudgets(page)
  await STEWARD(page).getByRole('link', { name: 'Open Budgets' }).tap()
  await onFinanceTab(page, 'Budget')
  await expectHeading(page, 'Finance')
})

test('T9 a Steward destination on the same path returns focus to the FAB', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await askBudgets(page)
  await STEWARD(page).getByRole('link', { name: 'Open Budgets' }).tap()
  await onFinanceTab(page, 'Budget')
  await expectHeld(page, page.getByRole('button', { name: 'Open Monarch Steward' }))
})

// ═════════════════════ T10 — a change that keeps the path ═══════════════════

test('T10 a tab switch that rewrites its entry does not move focus', async ({ page }) => {
  // Make the entry name a tab (Plans, written before the drill-down push), so a
  // later tab switch REPLACES the entry and changes its key (`screenTab.ts`).
  await gotoRoute(page, '/finance', 'light')
  await tab(page, 'Plans').tap()
  await page.locator('.mn-card-goals').first().tap()
  await headerBack(page).tap()
  await onFinanceTab(page, 'Plans')
  const before = await page.evaluate(() => (history.state as { key: string }).key)
  await tab(page, 'Budget').tap()
  await onFinanceTab(page, 'Budget')
  await expect.poll(() => page.evaluate(() => (history.state as { key: string }).key)).not.toBe(before)
  await expectHeld(page, tab(page, 'Budget'))
})

// ═════════════════════ T11 — scroll ═════════════════════════════════════════

test('T11 a forward push starts at the top; Back keeps the restored offset', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  // Gate 125: with no drawn status bar Home is 44 px shorter at the top, so the
  // Explore link (y 767-783) is in view at 375 x 812. The Academy band's tile
  // below it (y 805-897) still sits below the fold and still pushes a route.
  const tile = page.getByRole('button', { name: 'Track Spending' })
  await tile.scrollIntoViewIfNeeded()
  const offset = await page.evaluate(() => window.scrollY)
  expect(offset, 'the Track Spending tile sits below the fold').toBeGreaterThan(0)
  await tile.tap()
  await expectHeading(page, 'Finance')
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expectHeld(page, tile)
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})

// ═════════════════════ T13 — the new-recipient steps (R123-5) ═══════════════

test('T13 a new-recipient step change focuses the heading, forward and Back', async ({ page }) => {
  await gotoRoute(page, '/transfer', 'light')
  await page.getByRole('button', { name: 'New recipient' }).tap()
  await expectHeading(page, 'New Transfer')
  const subtitle = page.locator('.mvp-new-recipient .mn-header-default__subtitle')
  await page.getByRole('button', { name: 'Account Number', exact: true }).tap()
  await expect(subtitle).toHaveText('Select recipient bank')
  await expectHeading(page, 'New Transfer')
  await page.getByRole('button', { name: 'Affin Bank', exact: true }).tap()
  await expect(subtitle).toHaveText('Enter recipient details')
  await expectHeading(page, 'New Transfer')
  await page.goBack()
  await expect(subtitle).toHaveText('Select recipient bank')
  await expectHeading(page, 'New Transfer')
})

test('T13 a reload that returns a draftless step to the first moves nothing', async ({ page }) => {
  await gotoRoute(page, '/transfer', 'light')
  await page.getByRole('button', { name: 'New recipient' }).tap()
  await page.getByRole('button', { name: 'Account Number', exact: true }).tap()
  await page.getByRole('button', { name: 'Affin Bank', exact: true }).tap()
  await page.reload()
  await expect(page.locator('#root')).toHaveAttribute('data-store', /./)
  await expect(page.locator('.mvp-new-recipient .mn-header-default__subtitle')).toHaveText('Select Transfer Type')
  await page.evaluate(() => new Promise<void>((done) => setTimeout(done, 400)))
  expect(await atBody(page)).toBe(true)
})

// ═════════════════════ T14 — a bare click counts (TalkBack) ═════════════════

test('T14 a synthesised click with no pointer or key event counts as a user action', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  // element.click(): a click event only, as TalkBack's double-tap can deliver.
  await page.evaluate(() => (document.querySelector('[aria-label="Settings"]') as HTMLElement).click())
  await expect(page).toHaveURL(/\/settings$/)
  await expectHeading(page, 'Settings')
})

// ═════════════════════ T15 — one page heading on every route ════════════════

// ONE TEST PER ROUTE, each in its own page. A single page that loaded all 38 routes ran Chromium out of
// resources on the dev server (net::ERR_INSUFFICIENT_RESOURCES on the 34th, in Phase A2's first full run).
async function expectOnePageHeading(page: Page): Promise<void> {
  const found = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main h1')).map((h) => ({
      text: (h.textContent ?? '').trim(),
      tabIndex: h.getAttribute('tabindex'),
    })),
  )
  expect(found, 'exactly one <h1> in <main>').toHaveLength(1)
  expect(found[0].tabIndex, 'focusable by script only').toBe('-1')
  expect(found[0].text, 'with text').not.toBe('')
}

for (const route of ROUTES) {
  test(`T15 ${route} has exactly one <h1> in <main>, focusable by script only`, async ({ page }) => {
    await gotoRoute(page, route, 'light')
    await expectOnePageHeading(page)
  })
}

// And on every NON-DEFAULT tab state (Gate 123 Phase B F4): the loop above loads each route on its
// default tab only, so a heading a tab renders (Home's Cards and Stocks render ComingSoon) was never
// counted. The states come from the harness's own WALK, so a new tab is covered the day it exists.
for (const state of WALK.filter((s) => s.tab && !s.overlay && !s.store)) {
  test(`T15 ${stateTitle(state)} has exactly one <h1> in <main>, focusable by script only`, async ({ page }) => {
    await gotoState(page, state, 'light')
    await expectOnePageHeading(page)
  })
}

// ═════════════════════ T16 — the drill-downs (R123-6b, R123-6c) ═════════════

test('T16 the Plans tab -> a goal; header Back goes BACK to Plans, focus on the card', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await tab(page, 'Plans').tap()
  const start = await historyIndex(page)
  const card = page.locator('.mn-card-goals').first()
  await card.tap()
  await expectHeading(page, BALI.name)
  await headerBack(page).tap()
  await onFinanceTab(page, 'Plans')
  // Back, not a new /finance entry: the index returns to where it was.
  expect(await historyIndex(page)).toBe(start)
  await expectHeld(page, card)
})

test('T16 the Budget tab -> Details; header Back returns to Budget, focus on Details', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await tab(page, 'Budget').tap()
  const start = await historyIndex(page)
  const details = page.getByRole('button', { name: `Details for ${MONTHLY.name}` })
  await details.tap()
  await expectHeading(page, MONTHLY.name)
  await headerBack(page).tap()
  await onFinanceTab(page, 'Budget')
  expect(await historyIndex(page)).toBe(start)
  await expectHeld(page, details)
})

test('T16 a Plans commitment; DEVICE Back returns to the Plans tab (the tab was written)', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  await tab(page, 'Plans').tap()
  const row = page.locator('.mvp-plans__commitments .mn-list-item', { hasText: 'Golf Lesson' })
  await row.tap()
  await expect(page).toHaveURL(/\/finance\/plans\/commitments\/commitment-golf-lesson$/)
  // Wait for the drill-down to RENDER (Gate 123 Phase B F1). React Router commits a navigation in a
  // transition, so the URL changes first; a Back sent before the commit lands on a Finance screen
  // that never unmounted, which proves neither the tab write nor the restore (and flaked 5 in 15).
  await expectHeading(page, 'Golf Lesson')
  await page.goBack()
  await onFinanceTab(page, 'Plans')
  await expectHeld(page, row)
})

test('T16 an Overview holding; header Back goes BACK, focus on the card', async ({ page }) => {
  await gotoRoute(page, '/finance', 'light')
  const start = await historyIndex(page)
  const card = page.locator('.mn-card-balance').first()
  await card.tap()
  await expect(page).toHaveURL(/\/finance\/holding\//)
  await headerBack(page).tap()
  await onFinanceTab(page, 'Overview')
  expect(await historyIndex(page)).toBe(start)
  await expectHeld(page, card)
})

test('T16 a drill-down opened directly: header Back replaces it with its Finance tab', async ({ page }) => {
  await gotoRoute(page, `/finance/plans/goals/${BALI.id}`, 'light')
  expect(await historyIndex(page)).toBe(0)
  const length = await page.evaluate(() => history.length)
  await headerBack(page).tap()
  await onFinanceTab(page, 'Plans')
  expect(await historyIndex(page)).toBe(0)
  expect(await page.evaluate(() => history.length)).toBe(length)
  await expectHeading(page, 'Finance')
})

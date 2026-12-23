import { expect, test, type Locator, type Page } from '@playwright/test'
import { gotoRoute } from './harness'
import { COMMITMENTS } from '../src/data/commitments'
import { buildSend, offerMonthlySaving } from '../src/data/derive'
import { SAVING_NOT_DONE, homeInsights, sampleOfferName, savingExplained } from '../src/data/insights'
import { COMMITMENT_OFFERS } from '../src/data/offers'
import { RECIPIENTS } from '../src/data/recipients'
import { STEWARD_INSTRUCTION_WORDS } from '../src/data/steward'
import { TRANSACTIONS } from '../src/data/transactions'
import type { Commitment, Transaction } from '../src/data/types'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE INSIGHTS TELL THE TRUTH — Gate 128 (G88, G112; R128-1 … R128-9). No baseline.
 *
 * Node tests pin the rules, over the seed and over records made up here, so a card
 * is right after the user has changed something and not only on the seed. Browser
 * tests hold what a rule cannot: the cards on Home, where each one goes, that a
 * real send moves one, and that both savings cards can be closed on a short phone.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const YEAR = 2026
/** The rules print non-breaking spaces inside a figure or a date; compare as read. */
const plain = (text: string) => text.replace(/\u00a0/g, ' ')
const cards = (over: Partial<Parameters<typeof homeInsights>[0]> = {}) =>
  homeInsights({ transactions: TRANSACTIONS, commitments: COMMITMENTS, offers: COMMITMENT_OFFERS, referenceYear: YEAR, ...over })
const card = (id: string, over: Partial<Parameters<typeof homeInsights>[0]> = {}) => {
  const found = cards(over).find((c) => c.id === id)
  return found ? [plain(found.title), plain(found.description)] : null
}

const INTERNET = COMMITMENTS.find((c) => c.id === 'commitment-internet')!
const OFFER = COMMITMENT_OFFERS[0]!
const AEON = RECIPIENTS.find((r) => r.id === 'recipient-aeon-big')!
const RACHUM = RECIPIENTS.find((r) => r.id === 'recipient-rachum-greene')!

/** A purchase on a day, in the shape the ledger holds. */
const bought = (day: string, amount: number): Transaction => ({
  ...TRANSACTIONS.find((t) => t.id === 'txn-aeon-0915')!,
  id: `txn-made-up-${day}-${amount}`,
  occurredAt: `${day}T10:00:00`,
  amount: -amount,
})

// ═══════════════════════════════ Node: the rules ════════════════════════════

test('N1 the three cards over the seed', () => {
  expect(cards().map((c) => [c.id, plain(c.title), plain(c.description), c.linkLabel, c.destination])).toEqual([
    ['offer-saving', 'RM 50.00 less', 'a month with a sample Maxis Internet offer', 'View', { screen: 'commitment', commitmentId: 'commitment-internet' }],
    ['commitments', 'RM 2,055.00', 'a month across 7 commitments', 'Plan', { screen: 'finance-plans' }],
    ['spending', 'RM 686.09 spent', '01 Sept - 12 Sept, 27% less than 01 Aug - 12 Aug', 'View', { screen: 'finance-transactions' }],
  ])
})

test('N2 the offer card follows both prices, and is not drawn when there is no saving to state', () => {
  const plan = (amount: number) => COMMITMENTS.map((c) => (c.id === INTERNET.id ? { ...c, amount } : c))
  expect(card('offer-saving', { commitments: plan(99.9) })).toEqual(['RM 29.90 less', 'a month with a sample Maxis Internet offer'])
  expect(card('offer-saving', { offers: [{ ...OFFER, provider: 'Celcom', amount: 100 }] })).toEqual(['RM 20.00 less', 'a month with a sample Celcom Internet offer'])
  expect(card('offer-saving', { commitments: plan(70) }), 'the same price').toBeNull()
  expect(card('offer-saving', { commitments: plan(60) }), 'a dearer offer').toBeNull()
  expect(card('offer-saving', { offers: [] })).toBeNull()
  expect(card('offer-saving', { offers: [{ ...OFFER, commitmentId: 'gone' }] })).toBeNull()
  // A dearer offer does not hide a cheaper one behind it.
  expect(card('offer-saving', { offers: [{ ...OFFER, amount: 500 }, OFFER] })?.[0]).toBe('RM 50.00 less')
  // The panel says "It costs less than your … plan", so no stored offer may be dearer.
  for (const offer of COMMITMENT_OFFERS) {
    expect(offerMonthlySaving(COMMITMENTS.find((c) => c.id === offer.commitmentId)!, offer), offer.id).toBeGreaterThan(0)
  }
})

test('N3 the commitments card adds up the monthly ones, in sen, and counts the logos it hides', () => {
  const [mortgage] = COMMITMENTS as [Commitment]
  expect(card('commitments', { commitments: [mortgage] })).toEqual(['RM 1,200.00', 'a month across 1 commitment'])
  expect(card('commitments', { commitments: [{ ...mortgage, amount: 0.1 }, { ...mortgage, amount: 0.2 }] })).toEqual(['RM 0.30', 'a month across 2 commitments'])
  // A yearly bill is not a monthly one: neither added nor counted.
  expect(card('commitments', { commitments: [mortgage, { ...INTERNET, cadence: 'yearly' }] })).toEqual(['RM 1,200.00', 'a month across 1 commitment'])
  expect(card('commitments', { commitments: [{ ...INTERNET, cadence: 'yearly' }] })).toBeNull()
  expect(card('commitments', { commitments: [] })).toBeNull()
  const marks = (commitments: Commitment[]) => {
    const c = cards({ commitments }).find((x) => x.id === 'commitments')!
    return [c.logos, c.logoOverflow]
  }
  expect(marks(COMMITMENTS)).toEqual([['umobile', 'netflix'], 5])
  expect(marks([INTERNET])).toEqual([['umobile'], 0])
  expect(marks([mortgage]), 'an icon is not a logo, so it is counted').toEqual([[], 1])
})

test('N4 the spending card: more, less, the same, nothing before, and a year boundary', () => {
  const spending = (...rows: Transaction[]) => card('spending', { transactions: rows })
  expect(spending(bought('2026-03-05', 100), bought('2026-04-05', 150))).toEqual(['RM 150.00 spent', '01 Apr - 05 Apr, 50% more than 01 Mar - 05 Mar'])
  expect(spending(bought('2026-03-05', 100), bought('2026-04-05', 75))).toEqual(['RM 75.00 spent', '01 Apr - 05 Apr, 25% less than 01 Mar - 05 Mar'])
  expect(spending(bought('2026-03-05', 100), bought('2026-04-05', 100))).toEqual(['RM 100.00 spent', '01 Apr - 05 Apr, the same as 01 Mar - 05 Mar'])
  // Matching days: a purchase later in the month before is not compared.
  expect(spending(bought('2026-03-06', 900), bought('2026-04-05', 100))).toEqual(['RM 100.00 spent', '01 Apr - 05 Apr'])
  expect(spending(bought('2026-12-10', 100), bought('2027-01-10', 50))).toEqual(['RM 50.00 spent', '01 Jan - 10 Jan 2027, 50% less than 01 Dec - 10 Dec'])
  expect(spending()).toBeNull()
  // A figure never breaks: every space inside money or a date is non-breaking.
  const c = cards().find((x) => x.id === 'spending')!
  expect(c.title).toBe('RM\u00a0686.09 spent')
  expect(c.description).toBe('01\u00a0Sept - 12\u00a0Sept, 27% less than 01\u00a0Aug - 12\u00a0Aug')
})

test("N5 the user's own send changes the spending card; a send to a person is not spending", () => {
  const sent = (to: typeof AEON, now: Date, ringgit: number) => [
    ...TRANSACTIONS,
    buildSend({ recipient: to, accountId: 'main', amountSen: ringgit * 100, now, transactions: TRANSACTIONS, rules: [] }),
  ]
  // The seed's last evening, then a phone some months later: nothing is seeded there.
  const evening = new Date(2026, 8, 12, 20, 0)
  const december = new Date(2026, 11, 22, 9, 0)
  expect(card('spending', { transactions: sent(AEON, evening, 500) })).toEqual(['RM 1,186.09 spent', '01 Sept - 12 Sept, 27% more than 01 Aug - 12 Aug'])
  expect(card('spending', { transactions: sent(RACHUM, evening, 500) })).toEqual(['RM 686.09 spent', '01 Sept - 12 Sept, 27% less than 01 Aug - 12 Aug'])
  expect(card('spending', { transactions: sent(AEON, december, 100) })).toEqual(['RM 100.00 spent', '01 Dec - 22 Dec'])
  expect(card('spending', { transactions: sent(RACHUM, december, 100) })).toEqual(['RM 0.00 spent', '01 Dec - 22 Dec'])
  // The other two do not read the ledger.
  expect(cards({ transactions: sent(AEON, december, 100) }).slice(0, 2)).toEqual(cards().slice(0, 2))
})

test('N6 the panel compares the two records, and the offer is named a sample', () => {
  const { why, compared } = savingExplained(INTERNET, OFFER)
  expect(why).toBe('This is a sample Maxis offer stored in the demo. It costs less than your Internet plan.')
  expect(compared.map(plain)).toEqual(['Your plan: RM 120.00 a month', 'The offer: RM 70.00 a month', 'The difference: RM 50.00 a month'])
  const other = savingExplained({ ...INTERNET, name: 'Phone Plan', amount: 35.5 }, { ...OFFER, provider: 'Celcom', amount: 30 })
  expect(other.why).toBe('This is a sample Celcom offer stored in the demo. It costs less than your Phone Plan plan.')
  expect(other.compared.map(plain)).toEqual(['Your plan: RM 35.50 a month', 'The offer: RM 30.00 a month', 'The difference: RM 5.50 a month'])
  expect(sampleOfferName(OFFER)).toBe('Sample Maxis Offer')
})

test('N7 no card and no line of the panel tells the user what to do, or names a relative day', () => {
  const said = [
    ...cards().flatMap((c) => [c.title, c.description, c.linkLabel]),
    sampleOfferName(OFFER),
    savingExplained(INTERNET, OFFER).why,
    ...savingExplained(INTERNET, OFFER).compared,
    ...SAVING_NOT_DONE,
  ].map(plain)
  for (const word of [...STEWARD_INSTRUCTION_WORDS, 'today', 'yesterday', 'this month', 'last month']) {
    expect(said.filter((text) => new RegExp(`\\b${word}\\b`, 'i').test(text)), word).toEqual([])
  }
})

// ═══════════════════════════════ Browser ════════════════════════════════════

const carousel = (page: Page) => page.getByRole('region', { name: 'Insights' })
const homeCard = (page: Page, i: number) => carousel(page).locator('.mn-card-smart-insights').nth(i)
const insight = (page: Page) => page.getByRole('dialog', { name: 'Savings insight' })
const education = (page: Page) => page.getByRole('dialog', { name: 'How this saving was found' })

test('B1 Home draws the three computed cards, and none of the seeded claims', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await expect(carousel(page).locator('.mn-card-smart-insights')).toHaveCount(3)
  await expect(homeCard(page, 0)).toHaveText('RM 50.00 lessa month with a sample Maxis Internet offerView')
  await expect(homeCard(page, 1)).toHaveText('RM 2,055.00a month across 7 commitments+5Plan')
  await expect(homeCard(page, 2)).toHaveText('RM 686.09 spent01 Sept - 12 Sept, 27% less than 01 Aug - 12 AugView')
  await expect(page.locator('#root')).not.toContainText(/Save 30%|140\.82|RM 580|31 July/)
})

for (const [i, where, url, landed] of [
  [0, 'the Internet commitment', /\/finance\/plans\/commitments\/commitment-internet$/, (p: Page) => p.getByRole('heading', { level: 1, name: 'Internet' })],
  [1, 'the Plans tab', /\/finance$/, (p: Page) => p.getByRole('tab', { name: 'Plans', selected: true })],
  [2, 'the Transactions tab', /\/finance$/, (p: Page) => p.getByRole('tab', { name: 'Transactions', selected: true })],
] as [number, string, RegExp, (p: Page) => Locator][]) {
  test(`B2 card ${i + 1} opens ${where}, and Back returns to Home`, async ({ page }) => {
    await gotoRoute(page, '/', 'light')
    await homeCard(page, i).getByRole('button').click()
    await expect(landed(page)).toBeVisible()
    await expect(page).toHaveURL(url)
    expect(await page.evaluate(() => (history.state as { idx: number }).idx), 'one entry').toBe(1)
    await page.goBack()
    await expect(homeCard(page, i)).toBeVisible()
    await expect(page).toHaveURL(/\/$/)
  })
}

test('B3 "See all" says Coming soon. and goes nowhere', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await page.locator('.mvp-home__section', { has: carousel(page) }).getByRole('link', { name: 'See all' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Coming soon.' })).toBeVisible()
  await expect(page).toHaveURL(/\/#?$/)
})

test('B4 a payment made in the app moves the spending card', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  // The seed's newest day, in the evening: the payment becomes the newest row.
  await page.clock.setFixedTime(new Date(2026, 8, 12, 20, 0))
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.locator('.mvp-transfer__list > li', { hasText: AEON.name }).getByRole('button').click()
  await page.getByRole('combobox', { name: 'Transfer Amount' }).fill('500')
  await page.getByRole('button', { name: 'Transfer money' }).click()
  await page.getByRole('dialog', { name: 'Review transfer' }).getByRole('button', { name: 'Transfer now' }).click()
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(homeCard(page, 2)).toContainText('RM 1,186.09 spent')
  await expect(homeCard(page, 2)).toContainText('27% more than')
})

test('B5 the banner, the insight and the panel all say the offer is a sample, with the figures it rests on', async ({ page }) => {
  await gotoRoute(page, '/finance/plans/commitments/commitment-internet', 'light')
  await expect(page.locator('.mn-inline-message--ai')).toContainText('Sample Maxis Offer.')
  await page.locator('.mn-inline-message--ai .mn-btn').click()
  await expect(insight(page).locator('.mvp-insight__title')).toHaveText('Sample Maxis Offer')
  await expect(insight(page).locator('.mvp-insight__compare > *').nth(1)).toHaveText('OfferMaxisRM 70.00')
  await page.locator('.mvp-insight__learn').click()
  await expect(education(page).locator('.mvp-education__subtitle')).toHaveText('Your current price against the offer’s price')
  await expect(education(page).locator('.mvp-education__why')).toHaveText(
    'Why you’re seeing thisThis is a sample Maxis offer stored in the demo. It costs less than your Internet plan.',
  )
  await expect(education(page).locator('.mvp-education__group').nth(0)).toHaveText(
    'What Monarch ComparedYour plan: RM 120.00 a monthThe offer: RM 70.00 a monthThe difference: RM 50.00 a month',
  )
  await expect(education(page).locator('.mvp-education__group').nth(1)).toHaveText(`What Monarch does NOT do${SAVING_NOT_DONE.join('')}`)
  await expect(education(page).locator('.mvp-education__footnote')).toHaveText('Monarch shows the difference. You decide.')
  await expect(page.locator('#root, .mn-modal').filter({ hasText: /Promotion Available|Suggested|reviews your/ })).toHaveCount(0)
})

/**
 * R103-19 for the savings cards: the card is inside the Modal's box, its close control
 * and every button are on the screen with nothing over them, and the content scrolls
 * exactly when it is taller than its area.
 */
async function expectCapped(page: Page, dialog: Locator, buttons: number): Promise<{ scrolls: boolean }> {
  const view = page.viewportSize()!
  const box = (await dialog.boundingBox())!
  expect(box.y, 'the card starts inside the box').toBeGreaterThanOrEqual(15.5)
  expect(box.y + box.height, 'the card ends inside the box').toBeLessThanOrEqual(view.height - 15.5)
  const controls = [dialog.getByRole('button', { name: 'Close' }), ...(await dialog.locator('.mn-modal__footer .mn-btn').all())]
  expect(controls.length).toBe(1 + buttons)
  for (const control of controls) {
    const at = (await control.boundingBox())!
    expect(at.y, 'a control starts on the screen').toBeGreaterThanOrEqual(0)
    expect(at.y + at.height, 'a control ends on the screen').toBeLessThanOrEqual(view.height)
    expect(
      await control.evaluate((el) => {
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        return hit !== null && (hit === el || el.contains(hit))
      }),
      'nothing is painted over a control',
    ).toBe(true)
  }
  const content = dialog.locator('.mn-modal__content')
  const { client, scroll } = await content.evaluate((el) => ({ client: el.clientHeight, scroll: el.scrollHeight }))
  const scrolls = scroll > client
  if (scrolls) {
    await content.evaluate((el) => el.scrollTo(0, el.scrollHeight))
    expect(await content.evaluate((el) => el.scrollTop), 'the end can be reached').toBe(scroll - client)
  }
  return { scrolls }
}

for (const [width, height, educationScrolls] of [[375, 667, true], [375, 812, false], [430, 932, false]] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`${width}x${height} ${theme}`, () => {
      test.use({ viewport: { width, height } })
      test(`B6 both savings cards can be read and closed at ${width}x${height} [${theme}]`, async ({ page }) => {
        await gotoRoute(page, '/finance/plans/commitments/commitment-internet', theme)
        await page.locator('.mn-inline-message--ai .mn-btn').click()
        // It fits at every size: nothing to scroll, exactly (the 2px under the link).
        expect(await expectCapped(page, insight(page), 2)).toEqual({ scrolls: false })
        await page.locator('.mvp-insight__learn').tap()
        expect(await expectCapped(page, education(page), 1)).toEqual({ scrolls: educationScrolls })
        await education(page).getByRole('button', { name: 'Got it' }).tap()
        await expect(education(page)).toHaveCount(0)
        await page.locator('.mvp-insight__learn').tap()
        await education(page).getByRole('button', { name: 'Close' }).tap()
        await expect(education(page)).toHaveCount(0)
        await insight(page).getByRole('button', { name: 'Close' }).tap()
        await expect(page.getByRole('dialog')).toHaveCount(0)
      })
    })
  }
}

import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { gotoRoute, watchForProblems } from './harness'
import { PROFILE } from '../src/data/profile'
import {
  CODE_LENGTH,
  DEMO_CODE,
  DEMO_PASSWORD,
  STEPS,
  STEP_PROGRESS,
  TOTAL_STEPS,
  WELCOME_PATH,
  codeProblem,
  finishDelta,
  nextStep,
  startOf,
} from '../src/onboarding/onboardingSteps'
import { ONBOARDED_STORAGE_KEY } from '../src/onboarding/onboardingFlag'
import {
  DEFAULT_THEME_PREFERENCE,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  parseThemePreference,
  resolveTheme,
} from '../src/theme/themePreference'
import { chromeFor } from '../src/shell/chrome'

/**
 * ─────────────────────────── FLOW 12, THE WELCOME — Gate 120 ───────────────────────────
 *
 * The first-run guard, the flag, the steps' history and focus, Skip, Log In,
 * Finish Setup, the replay row, the discarded draft, the code step, the
 * password reveal, the System theme (live and before first paint), and the
 * persona's readers. No baseline: the walk photographs the steps
 * (`ONBOARDING_STATES`).
 *
 * MOST TESTS START ON A FRESH DEVICE. The config gives every context the
 * welcome already done (`ONBOARDED_STORAGE_STATE`); the `fresh` describe blocks
 * opt out, so the guard is exercised as a tester's first launch meets it.
 *
 * Every history assertion reads React Router's own `history.state.idx`
 * (R120-3), never the URL alone: "Back" and "replace with the previous entry"
 * render the same screen (R103-17's lesson).
 */

const FRESH = { cookies: [], origins: [] }

const idx = (page: Page) => page.evaluate(() => (history.state as { idx?: number } | null)?.idx ?? null)
const flag = (page: Page) => page.evaluate((k) => localStorage.getItem(k), ONBOARDED_STORAGE_KEY)
const step = (page: Page) => page.locator('.mvp-onboarding').getAttribute('data-step')
const heading = (page: Page) => page.locator('.mvp-onboarding h1')
const next = (page: Page) => page.locator('.mvp-onboarding__actions .mn-btn')
const back = (page: Page) => page.getByRole('button', { name: 'Back' })
const skip = (page: Page) => page.locator('.mvp-onboarding .mn-header-default__action a')
const signUp = (page: Page) => page.getByRole('button', { name: 'Sign Up' })
const logIn = (page: Page) => page.getByRole('button', { name: 'Log In' })

/** The first screen, as the guard lands a fresh device on it. */
async function arrive(page: Page, route = '/') {
  await gotoRoute(page, route, 'light')
  await expect(page).toHaveURL(/\/welcome$/)
  await expect(page.locator('.mvp-welcome')).toBeVisible()
}

const TITLES: Record<string, string> = {
  country: 'Country of Residence',
  scan: 'Scan Your IC',
  sample: 'Sample Photo of an IC',
  details: 'Does everything look right?',
  contact: 'Add Your Contact Info',
  code: 'Verify Your Phone',
  password: 'Create a Password',
  appearance: 'Choose How Monarch Looks',
}

/** Next on the current step; the code step is given the demo code first. */
async function advance(page: Page) {
  const current = await step(page)
  if (current === 'sample') {
    await page.getByRole('button', { name: 'Use the sample photo' }).click()
  } else {
    if (current === 'code') await page.locator('.mn-code-input__input').fill(DEMO_CODE)
    await next(page).click()
  }
}

/** Sign Up, then Next until `target`. */
async function walkTo(page: Page, target: string) {
  await signUp(page).click()
  await expect(page.locator('.mvp-onboarding[data-step="country"]')).toBeVisible()
  while ((await step(page)) !== target) {
    const before = await step(page)
    await advance(page)
    await expect.poll(() => step(page)).not.toBe(before)
  }
  await expect(heading(page)).toHaveText(TITLES[target])
}

/** Focus on `locator` survives `ms` with no focusout (R92-24). */
async function holdsFocus(page: Page, selector: string, ms = 400) {
  await expect(page.locator(selector)).toBeFocused()
  const lost = await page.evaluate(
    ([sel, wait]) =>
      new Promise<number>((resolve) => {
        const el = document.querySelector(sel)!
        let n = 0
        el.addEventListener('focusout', () => (n += 1))
        setTimeout(() => resolve(n + (document.activeElement === el ? 0 : 1)), wait as number)
      }),
    [selector, ms] as const,
  )
  expect(lost, `focus left ${selector} within ${ms} ms`).toBe(0)
}

/** The path and history index are these, and are still these `ms` later. */
async function staysAt(page: Page, path: string, index: number, ms = 400) {
  const here = () =>
    page.evaluate(() => [location.pathname, (history.state as { idx?: number } | null)?.idx ?? null])
  await expect.poll(here).toEqual([path, index])
  await page.evaluate((wait) => new Promise((resolve) => setTimeout(resolve, wait)), ms)
  expect(await here(), `still ${path} at ${index} after ${ms} ms`).toEqual([path, index])
}

/** Home, then the avatar to Settings, as a user gets there. Returns both indexes. */
async function openSettingsFromHome(page: Page) {
  await gotoRoute(page, '/', 'light')
  const home = (await idx(page))!
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page).toHaveURL(/\/settings$/)
  return { home, settings: (await idx(page))! }
}

/** From here on, record every write that would take the done-flag away. */
async function watchFlag(page: Page) {
  await page.evaluate((key) => {
    const lost: string[] = []
    ;(window as unknown as { __flagLost: string[] }).__flagLost = lost
    const { setItem, removeItem, clear } = Storage.prototype
    Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
      if (k === key && v !== '1') lost.push(`set ${v}`)
      setItem.call(this, k, v)
    }
    Storage.prototype.removeItem = function (this: Storage, k: string) {
      if (k === key) lost.push('removed')
      removeItem.call(this, k)
    }
    Storage.prototype.clear = function (this: Storage) {
      lost.push('cleared')
      clear.call(this)
    }
  }, ONBOARDED_STORAGE_KEY)
}
const flagLost = (page: Page) => page.evaluate(() => (window as unknown as { __flagLost?: string[] }).__flagLost)

const replay = (page: Page) => page.getByRole('button', { name: 'Show the welcome again' }).click()

// ═══════════════════════════ the pure rules ═════════════════════════════

test('N1 the steps: eight after the welcome, six on the bar, each Next one step on', () => {
  expect(STEPS).toEqual(['welcome', 'country', 'scan', 'sample', 'details', 'contact', 'code', 'password', 'appearance'])
  expect(TOTAL_STEPS).toBe(6)
  const bars = STEPS.filter((s) => s !== 'welcome').map((s) => STEP_PROGRESS[s as Exclude<typeof s, 'welcome'>])
  expect(bars).toEqual([1, 2, 2, 2, 3, 4, 5, 6])
  STEPS.forEach((s, i) => expect(nextStep(s)).toBe(STEPS[i + 1] ?? null))
  expect(finishDelta(2, 7)).toBe(-5)
  expect(finishDelta(4, 4)).toBe(0)
  expect(startOf({ onboardingStart: 3 }, 9)).toBe(3)
  expect(startOf(null, 9)).toBe(9)
  expect(startOf({ onboardingStart: 12 }, 9), 'a start after the current entry is not trusted').toBe(9)
  expect(chromeFor(WELCOME_PATH)).toEqual({ nav: 'suppressed', fab: false, statusBar: 'page' })
})

test('N2 the demo code: incomplete, wrong, right', () => {
  expect(DEMO_CODE).toMatch(/^\d{6}$/)
  expect(CODE_LENGTH).toBe(6)
  expect(codeProblem('')).toBe('incomplete')
  expect(codeProblem(DEMO_CODE.slice(0, 5))).toBe('incomplete')
  expect(codeProblem('000000')).toBe('wrong')
  expect(codeProblem(DEMO_CODE)).toBeNull()
})

test('N3 the persona is consistent and fictional', () => {
  const [ymd, pb, last4] = PROFILE.idNumber.split('-')
  const [y, m, d] = PROFILE.dateOfBirth.split('-')
  expect(ymd, 'the ID number starts with the date of birth').toBe(`${y.slice(2)}${m}${d}`)
  expect(pb, 'place-of-birth code 19 is assigned to no place').toBe('19')
  expect(Number(last4) % 2, 'last digit even').toBe(0)
  expect(PROFILE.email.endsWith('@example.com'), 'RFC 2606 reserved domain').toBe(true)
  expect(PROFILE.phoneMasked.slice(-4)).toBe(PROFILE.phone.slice(-4))
  expect(PROFILE.fullName.startsWith(PROFILE.firstName)).toBe(true)
})

test('N4 the theme: System is the default and follows the OS', () => {
  expect(THEME_PREFERENCES).toEqual(['light', 'dark', 'system'])
  expect(DEFAULT_THEME_PREFERENCE).toBe('system')
  expect(parseThemePreference('purple')).toBe('system')
  expect(parseThemePreference(null)).toBe('system')
  for (const os of [false, true]) {
    expect(resolveTheme('light', os)).toBe('light')
    expect(resolveTheme('dark', os)).toBe('dark')
    expect(resolveTheme('system', os)).toBe(os ? 'dark' : 'light')
  }
})

// ═══════════════════════════ the guard ══════════════════════════════════

test.describe('a fresh device', () => {
  test.use({ storageState: FRESH })

  test('B1 a deep link lands on the welcome, replacing its own entry, and Log In goes Home, not to the link', async ({
    page,
  }) => {
    const problems = watchForProblems(page)
    await arrive(page, '/finance/plans/goals/goal-bali-trip')
    const at = await idx(page)
    expect(await flag(page)).toBeNull()
    await expect(page.locator('.mvp-welcome .mn-header-default__back')).toHaveCount(0)
    await expect(page.locator('.mvp-welcome')).toContainText('This is a demo app. There are no real accounts.')
    const length = await page.evaluate(() => history.length)

    await logIn(page).click()
    await expect(page).toHaveURL(/\/$/)
    expect(await idx(page), 'Log In replaced the welcome').toBe(at)
    expect(await page.evaluate(() => history.length)).toBe(length)
    expect(await flag(page)).toBe('1')
    await expect(page.getByRole('tab', { name: 'Accounts' })).toHaveAttribute('aria-selected', 'true')
    expect(problems.console).toEqual([])
  })

  test('B2 the guard redirects only after the store has been read', async ({ page }) => {
    await page.addInitScript(() => {
      const log: string[] = []
      ;(window as unknown as { __order: string[] }).__order = log
      const replace = history.replaceState.bind(history)
      history.replaceState = (data, unused, url) => {
        if (url && String(url).includes('/welcome')) log.push('redirect')
        return replace(data, unused, url)
      }
      new MutationObserver(() => {
        const root = document.getElementById('root')
        if (root?.hasAttribute('data-store') && !log.includes('store')) log.push('store')
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-store'] })
    })
    await arrive(page, '/settings')
    const order = await page.evaluate(() => (window as unknown as { __order: string[] }).__order)
    // The store is read first, then the guard redirects. React's StrictMode runs
    // <Navigate>'s effect twice in development, so the redirect may be logged
    // twice; both are replaces, which add no history entry.
    expect(order[0], order.join(', ')).toBe('store')
    expect(order.length, order.join(', ')).toBeGreaterThan(1)
    expect(order.slice(1).every((e) => e === 'redirect'), order.join(', ')).toBe(true)
  })

  test('B3 each step is one history entry; Back walks them in order and focuses each heading', async ({ page }) => {
    await arrive(page)
    const start = await idx(page)
    await signUp(page).click()
    const order = STEPS.slice(1)
    for (let i = 0; i < order.length; i++) {
      await expect(page.locator(`.mvp-onboarding[data-step="${order[i]}"]`)).toBeVisible()
      expect(await idx(page), `${order[i]} is entry ${i + 1}`).toBe(start! + i + 1)
      await expect(heading(page)).toHaveText(TITLES[order[i]])
      await holdsFocus(page, '.mvp-onboarding h1')
      await expect(page.getByRole('progressbar')).toHaveAttribute(
        'aria-label',
        `Step ${STEP_PROGRESS[order[i] as keyof typeof STEP_PROGRESS]} of 6`,
      )
      await expect(skip(page)).toHaveText('Skip')
      if (i < order.length - 1) await advance(page)
    }
    for (let i = order.length - 2; i >= 0; i--) {
      await back(page).click()
      await expect(page.locator(`.mvp-onboarding[data-step="${order[i]}"]`)).toBeVisible()
      expect(await idx(page)).toBe(start! + i + 1)
      await holdsFocus(page, '.mvp-onboarding h1')
    }
    await back(page).click()
    await expect(page.locator('.mvp-welcome')).toBeVisible()
    expect(await idx(page)).toBe(start)
    await holdsFocus(page, '.mvp-welcome h1')
  })

  test('B4 Finish Setup goes Home, replacing the welcome; Back never re-enters it', async ({ page }) => {
    await arrive(page)
    const start = await idx(page)
    await walkTo(page, 'appearance')
    await expect(next(page)).toHaveText('Finish Setup')
    await next(page).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('.mvp-home')).toBeVisible()
    expect(await idx(page), 'Home took the welcome entry').toBe(start)
    expect(await flag(page)).toBe('1')
    await page.goBack()
    await expect(page).not.toHaveURL(/\/welcome/)
  })

  test('B5 Skip on a middle step goes Home, replacing the welcome, and marks the device done', async ({ page }) => {
    await arrive(page)
    const start = await idx(page)
    await walkTo(page, 'contact')
    await skip(page).click()
    await expect(page).toHaveURL(/\/$/)
    expect(await idx(page)).toBe(start)
    expect(await flag(page)).toBe('1')
    // A reload stays home: the device is done.
    await page.reload()
    await expect(page).toHaveURL(/\/$/)
  })

  test('B6 nothing in the welcome is stored, and the draft is gone when it is left', async ({ page }) => {
    await arrive(page)
    await walkTo(page, 'details')
    const name = page.getByLabel('Name', { exact: true })
    await expect(name).toHaveValue(PROFILE.fullName)
    await name.fill('Someone Else')
    await expect(page.getByLabel('IC Number')).toHaveAttribute('readonly', '')
    await expect(page.getByLabel('IC Number')).toHaveValue(PROFILE.idNumber)
    const born = page.getByLabel('Date of Birth')
    await expect(born).toHaveAttribute('readonly', '')
    await born.click()
    await page.keyboard.type('9')
    await expect(born).toHaveValue('30 May 1988')
    await expect(page.getByLabel('Gender')).toHaveAttribute('readonly', '')
    await skip(page).click()
    await expect(page).toHaveURL(/\/$/)

    // The store holds no snapshot: onboarding wrote nothing to IndexedDB.
    const records = await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open('monarch-mvp')
        r.onsuccess = () => res(r.result)
        r.onerror = () => rej(r.error)
      })
      const keys = await new Promise<IDBValidKey[]>((res) => {
        const r = db.transaction('records').objectStore('records').getAllKeys()
        r.onsuccess = () => res(r.result)
      })
      db.close()
      return keys
    })
    expect(records).toEqual([])
    const keys = await page.evaluate(() => Object.keys(localStorage).sort())
    expect(keys).toEqual([ONBOARDED_STORAGE_KEY])

    // Replayed, the details are the persona again.
    await page.evaluate((k) => localStorage.removeItem(k), ONBOARDED_STORAGE_KEY)
    await page.reload()
    await expect(page).toHaveURL(/\/welcome$/)
    await walkTo(page, 'details')
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue(PROFILE.fullName)
  })

  test('B7 the code step: incomplete, wrong, pasted, right', async ({ page }) => {
    await arrive(page)
    await walkTo(page, 'code')
    const input = page.locator('.mn-code-input__input')
    await expect(input).toHaveAccessibleName('Verify Your Phone')
    await expect(page.locator('.mvp-onboarding')).toContainText(`Demo code: ${DEMO_CODE}`)
    await expect(page.locator('.mvp-onboarding')).toContainText(PROFILE.phoneMasked)

    await next(page).click()
    await expect(page.locator('.mn-field-message--error')).toHaveText('Enter all 6 digits of the demo code.')
    await holdsFocus(page, '.mn-code-input__input')
    expect(await step(page)).toBe('code')

    await input.fill('111111')
    await expect(page.locator('.mn-field-message--error')).toHaveText(`That isn't the demo code. Enter ${DEMO_CODE}.`)
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    // Next does not pass a wrong full code either: it stays, on the code field.
    await next(page).click()
    await holdsFocus(page, '.mn-code-input__input')
    expect(await step(page)).toBe('code')
    await expect(page.locator('.mn-field-message--error')).toHaveText(`That isn't the demo code. Enter ${DEMO_CODE}.`)

    await input.fill('')
    await input.focus()
    await page.evaluate((code) => {
      const el = document.querySelector<HTMLInputElement>('.mn-code-input__input')!
      const data = new DataTransfer()
      data.setData('text/plain', `${code.slice(0, 3)} ${code.slice(3)}`)
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
    }, DEMO_CODE)
    await expect(input).toHaveValue(DEMO_CODE)
    await expect(page.locator('.mn-field-message--error')).toHaveCount(0)
    await next(page).click()
    await expect(page.locator('.mvp-onboarding[data-step="password"]')).toBeVisible()
  })

  test('B8 the password: fixed, read-only, revealed by a constant-named toggle', async ({ page }) => {
    await arrive(page)
    await walkTo(page, 'password')
    for (const name of ['password', 'confirm']) {
      const input = page.locator(`input[name="${name}"]`)
      const action = page.locator(`.mn-field:has(input[name="${name}"]) .mn-field__action`)
      await expect(input).toHaveAttribute('readonly', '')
      await expect(input).toHaveValue(DEMO_PASSWORD)
      await expect(input).toHaveAttribute('type', 'password')
      await expect(action).toHaveAccessibleName('Show password')
      await expect(action).toHaveAttribute('aria-pressed', 'false')
      await action.click()
      await expect(input).toHaveAttribute('type', 'text')
      await expect(action).toHaveAttribute('aria-pressed', 'true')
      await expect(action).toHaveAccessibleName('Show password')
      await action.click()
      await expect(input).toHaveAttribute('type', 'password')
    }
  })

  test('B9 the country list is a view with its own entry; Back returns focus to the field', async ({ page }) => {
    await arrive(page)
    await signUp(page).click()
    const at = await idx(page)
    await page.locator('.mvp-onboarding .mn-select__input').click()
    await expect(page.locator('.mn-option-list [role="option"]')).toHaveText('Malaysia')
    await expect(page.locator('.mn-option-list [role="option"]')).toHaveAttribute('aria-selected', 'true')
    expect(await idx(page)).toBe(at! + 1)
    await page.locator('.mn-option-list [role="option"]').click()
    await expect(page.locator('.mvp-onboarding[data-step="country"] h1')).toBeVisible()
    expect(await idx(page)).toBe(at)
    await holdsFocus(page, '.mvp-onboarding .mn-select__input')
  })

  test('B10 the appearance step: System by default, and it follows the OS live', async ({ page }) => {
    await arrive(page)
    await walkTo(page, 'appearance')
    const system = page.getByRole('radio', { name: 'System' })
    await expect(system).toBeChecked()
    await expect(page.locator('html')).toHaveAttribute('data-theme', '')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', '')

    await page.locator('label.mn-radio:has-text("Dark")').click()
    await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(await page.evaluate((k) => localStorage.getItem(k), THEME_STORAGE_KEY)).toBe('dark')
    // Dark ignores the OS.
    await page.emulateMedia({ colorScheme: 'light' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    await page.locator('label.mn-radio:has-text("System")').click()
    expect(await page.evaluate((k) => localStorage.getItem(k), THEME_STORAGE_KEY)).toBe('system')
    await expect(page.locator('html')).toHaveAttribute('data-theme', '')
  })

  test('B16 a device that cannot write the flag: Log In reaches Home and the welcome stays away until the next launch', async ({
    page,
  }) => {
    const problems = watchForProblems(page)
    await page.addInitScript((key) => {
      const { setItem } = Storage.prototype
      Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
        if (k === key) throw new DOMException('storage is full', 'QuotaExceededError')
        setItem.call(this, k, v)
      }
    }, ONBOARDED_STORAGE_KEY)
    await arrive(page)
    const at = (await idx(page))!
    await logIn(page).click()
    await expect(page.locator('.mvp-home')).toBeVisible()
    await staysAt(page, '/', at)
    expect(await flag(page), 'the write really was refused').toBeNull()

    // The guard runs on every route change: this session remembers.
    await page.getByRole('button', { name: 'Settings' }).click()
    await staysAt(page, '/settings', at + 1)
    await page.goBack()
    await staysAt(page, '/', at)
    await expect(page.locator('.mvp-home')).toBeVisible()

    // A reload is a new launch, and nothing could be kept (R120-1).
    await page.reload()
    await expect(page).toHaveURL(/\/welcome$/)
    await logIn(page).click()
    await expect(page.locator('.mvp-home')).toBeVisible()
    expect(problems.console).toEqual([])
  })
})

// ═══════════════════════════ before first paint ═════════════════════════

for (const [stored, os, expected] of [
  ['light', 'dark', ''],
  ['dark', 'light', 'dark'],
  ['system', 'dark', 'dark'],
  ['system', 'light', ''],
  [null, 'dark', 'dark'],
] as const) {
  test(`B11 stored ${stored ?? '(none)'}, OS ${os}: the theme is right before <body> paints`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: os })
    await page.addInitScript(
      ([key, value]) => {
        if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
        const seen = { values: [] as (string | null)[], atBody: 'unset' as string | null }
        ;(window as unknown as { __theme: typeof seen }).__theme = seen
        new MutationObserver((records) => {
          for (const r of records) {
            if (r.type === 'attributes' && r.attributeName === 'data-theme') {
              seen.values.push(document.documentElement.getAttribute('data-theme'))
            }
            if (r.type === 'childList' && seen.atBody === 'unset' && document.body) {
              seen.atBody = document.documentElement.getAttribute('data-theme') ?? ''
            }
          }
        }).observe(document, { subtree: true, childList: true, attributes: true })
      },
      [THEME_STORAGE_KEY, stored] as const,
    )
    await page.goto('/settings')
    await expect(page.locator('#root')).toHaveAttribute('data-store', /^(persist|memory|readonly)$/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', expected)
    const seen = await page.evaluate(
      () => (window as unknown as { __theme: { values: (string | null)[]; atBody: string | null } }).__theme,
    )
    expect(seen.atBody, 'the theme when <body> appeared').toBe(expected)
    expect(seen.values.every((v) => (v ?? '') === expected), seen.values.join(', ')).toBe(true)
  })
}

// ═══════════════════════════ Settings ═══════════════════════════════════

test('B12 "Show the welcome again" opens it over Settings, keeps the flag, and Skip lands on Home with Settings behind it', async ({
  page,
}) => {
  const at = await openSettingsFromHome(page)
  await watchFlag(page)
  await replay(page)
  await expect(page.locator('.mvp-welcome')).toBeVisible()
  await staysAt(page, '/welcome', at.settings + 1)
  expect(await flag(page), 'the replay leaves the device done').toBe('1')

  await walkTo(page, 'scan')
  await skip(page).click()
  await expect(page.locator('.mvp-home')).toBeVisible()
  await staysAt(page, '/', at.settings + 1) // Home took the welcome's entry
  await page.goBack()
  await staysAt(page, '/settings', at.settings)
  await page.goBack()
  await staysAt(page, '/', at.home)
  await expect(page.locator('.mvp-home')).toBeVisible()
  expect(await flag(page)).toBe('1')
  expect(await flagLost(page)).toEqual([])
})

test('B17 the draft is gone after the welcome is left, with no reload between', async ({ page }) => {
  await openSettingsFromHome(page)
  await replay(page)
  await walkTo(page, 'details')
  await page.getByLabel('Name', { exact: true }).fill('Someone Else')
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Someone Else')
  await skip(page).click()
  await expect(page.locator('.mvp-home')).toBeVisible()

  // The same document: only leaving the welcome can have dropped the draft.
  await page.getByRole('button', { name: 'Settings' }).click()
  await replay(page)
  await walkTo(page, 'details')
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue(PROFILE.fullName)
})

test('B18 Back from a replayed welcome returns to Settings, from the welcome and from a step', async ({ page }) => {
  const at = await openSettingsFromHome(page)
  await watchFlag(page)

  // From the welcome itself: device Back is Settings.
  await replay(page)
  await expect(page.locator('.mvp-welcome')).toBeVisible()
  await page.goBack()
  await staysAt(page, '/settings', at.settings)
  await expect(page.locator('.mvp-settings')).toBeVisible()
  expect(await flag(page)).toBe('1')

  // From a step: the previous step, then the welcome, then Settings.
  await replay(page)
  await walkTo(page, 'scan')
  await staysAt(page, '/welcome', at.settings + 3)
  await page.goBack()
  await staysAt(page, '/welcome', at.settings + 2)
  expect(await step(page)).toBe('country')
  await back(page).click()
  await staysAt(page, '/welcome', at.settings + 1)
  await expect(page.locator('.mvp-welcome')).toBeVisible()
  await page.goBack()
  await staysAt(page, '/settings', at.settings)
  await expect(page.locator('.mvp-settings')).toBeVisible()
  expect(await flag(page)).toBe('1')
  expect(await flagLost(page)).toEqual([])
})

test('B19 Log In and Finish Setup from a replay land on Home, and Back never re-enters the welcome', async ({ page }) => {
  const at = await openSettingsFromHome(page)
  await watchFlag(page)

  await replay(page)
  await logIn(page).click()
  await expect(page.locator('.mvp-home')).toBeVisible()
  await staysAt(page, '/', at.settings + 1)
  await page.goBack()
  await staysAt(page, '/settings', at.settings)

  await replay(page)
  await walkTo(page, 'appearance')
  await next(page).click()
  await expect(page.locator('.mvp-home')).toBeVisible()
  await staysAt(page, '/', at.settings + 1)
  await page.goBack()
  await staysAt(page, '/settings', at.settings)
  await page.goBack()
  await staysAt(page, '/', at.home)
  await expect(page.locator('.mvp-home')).toBeVisible()
  expect(await flag(page)).toBe('1')
  expect(await flagLost(page)).toEqual([])
})

test('B13 Reset data leaves the welcome done', async ({ page }) => {
  await gotoRoute(page, '/settings', 'light')
  await page.locator('.mvp-settings__action .mn-btn').click()
  await page.getByRole('dialog', { name: 'Reset demo data?' }).getByRole('button', { name: 'Reset' }).click()
  await expect(page.locator('.mvp-notice')).toContainText('Demo data restored.')
  expect(await flag(page)).toBe('1')
  await page.goto('/finance')
  await expect(page).toHaveURL(/\/finance$/)
})

test('B14 the persona is what Home, Finance and the Academy print', async ({ page }) => {
  await gotoRoute(page, '/', 'light')
  await expect(page.locator('.mn-header-bg')).toContainText(`Hi, ${PROFILE.firstName} 👋`)
  // No screen spells the name itself any more (R120-6).
  for (const file of ['src/flows/homepage/HomepageScreen.tsx', 'src/flows/finance/FinanceScreen.tsx', 'src/data/academy.ts']) {
    expect(readFileSync(file, 'utf8'), file).not.toMatch(/Margaret/)
  }
  await gotoRoute(page, '/academy', 'light')
  await page.getByRole('tab', { name: 'Wealth Wisdom' }).click()
  await expect(page.getByText(`Start here, ${PROFILE.firstName}`)).toBeVisible()
})

test('B15 the pre-paint script reads the theme key and the OS query, and nothing else', () => {
  const html = readFileSync('index.html', 'utf8')
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
  expect(scripts).toHaveLength(1)
  expect(scripts[0]).toContain(`'${THEME_STORAGE_KEY}'`)
  expect(scripts[0]).toContain(`'(prefers-color-scheme: dark)'`)
  expect(scripts[0]).not.toContain(ONBOARDED_STORAGE_KEY)
})

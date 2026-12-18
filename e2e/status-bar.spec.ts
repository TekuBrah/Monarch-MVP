import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { DEFAULT_VIEWPORT, DEVICE_SCALE_FACTOR, ROUTES, finishAnimations, forceStandalone, gotoRoute, topInset } from './harness'
import { chromeFor } from '../src/shell/chrome'
import { WELCOME_PATH, stepOf } from '../src/onboarding/onboardingSteps'

/*
  GATE 125 — NO FAKE STATUS BAR (R125-1 … R125-7).

  THE STANDARD (R125-6): a screen never draws OS chrome; the platform draws it,
  and the app reserves exactly what the platform reports. So on every route,
  in every context, no DS `StatusBar` is in the DOM and the top of the screen
  sits at exactly `env(safe-area-inset-top)`:
    - a `'page'` route: the shell pads that inset, and the screen's header (or,
      on `/more`, its first content) starts at it;
    - an `'artwork'` route (`/`, `/finance`): `HeaderBg statusBar="system"`
      reaches y=0 and pads its own content by the inset plus 8 (DS v2.21.0,
      R125-3), so it is the inset plus 68 tall and its first row sits at the
      inset plus 8;
    - the welcome's `'brand'` first screen: the gradient reaches y=0 and pads
      its content by exactly the inset.

  THREE CONTEXTS, because the inset is a device fact the harness cannot get by
  default: a browser tab (the config's own context, inset 0); installed with
  inset 0 (Android: Chrome draws its own strip above the viewport); installed
  with a 47 px inset (a platform that runs the viewport under its bar, e.g. iOS
  `black-translucent`, not shipped — R125-5). "Installed" is FORCED by
  `forceStandalone` (Chromium 151 cannot emulate `display-mode`), which proves
  itself after every navigation.

  No baseline: geometry is asserted as numbers, which is what changes between
  the three contexts while every screenshot would look the same at inset 0.
*/

test.use({ viewport: DEFAULT_VIEWPORT, hasTouch: true })

/** The artwork strip colour, READ from `useStatusBarColor.ts` (the harness parses `App.tsx` the same way)
 *  rather than retyped, so the expectation cannot drift from the constant the app writes. The module is not
 *  imported: it reaches a `.tsx` file, which the e2e project does not compile. */
const STATUS_BAR_ARTWORK = (() => {
  const src = readFileSync(new URL('../src/shell/useStatusBarColor.ts', import.meta.url), 'utf8')
  const m = src.match(/^const STATUS_BAR_ARTWORK = '(#[0-9a-fA-F]{6})'/m)
  if (!m) throw new Error('STATUS_BAR_ARTWORK not found in useStatusBarColor.ts')
  return m[1]
})()

/** `HeaderBg`'s two numbers under `statusBar="system"` at inset 0 (DS v2.21.0, R125-3). */
const HEADER_BG_HEIGHT = 68
const HEADER_BG_ROW_OFFSET = 8

type Context = { name: string; standalone: boolean; inset: number }
const CONTEXTS: Context[] = [
  { name: 'tab', standalone: false, inset: 0 },
  { name: 'installed, inset 0', standalone: true, inset: 0 },
  { name: 'installed, inset 47', standalone: true, inset: 47 },
]

const COUNTRY_STEP = `${WELCOME_PATH} [step:country]`
const TARGETS = [...ROUTES, COUNTRY_STEP]

type Kind = 'artwork' | 'brand' | 'page-header' | 'page-bare'
function kindOf(target: string): Kind {
  if (target === WELCOME_PATH) return 'brand'
  if (target === COUNTRY_STEP) return 'page-header'
  if (chromeFor(target).statusBar === 'artwork') return 'artwork'
  if (target === '/more') return 'page-bare'
  return 'page-header'
}

async function open(page: Page, target: string, ctx: Context, theme: 'light' | 'dark' = 'light'): Promise<void> {
  const prove = ctx.standalone ? await forceStandalone(page, ctx.inset) : null
  await gotoRoute(page, target === COUNTRY_STEP ? WELCOME_PATH : target, theme)
  if (prove) await prove()
  if (target === COUNTRY_STEP) {
    await page.getByRole('button', { name: 'Sign Up' }).click()
    await expect(page.locator('.mvp-onboarding .mn-header-default')).toHaveCount(1)
    if (prove) await prove()
  }
  if (!ctx.standalone) {
    expect(await page.evaluate(() => matchMedia('(display-mode: standalone)').matches), 'a tab is not standalone').toBe(false)
    expect(await topInset(page), 'a tab has no top inset').toBe(0)
  }
}

async function measureTop(page: Page) {
  return page.evaluate(() => {
    const box = (sel: string) => {
      const el = document.querySelector(sel)
      return el ? el.getBoundingClientRect() : null
    }
    const main = document.querySelector('main.mvp-shell__main') as HTMLElement
    const screen = main.firstElementChild as HTMLElement | null
    const bg = document.querySelector('main .mn-header-bg') as HTMLElement | null
    const welcome = document.querySelector('main .mvp-welcome') as HTMLElement | null
    return {
      statusBars: document.querySelectorAll('.mn-status-bar').length,
      scrollY: window.scrollY,
      mainTop: main.getBoundingClientRect().top,
      mainPad: parseFloat(getComputedStyle(main).paddingTop),
      surfaceToTop: main.classList.contains('mvp-shell__main--surface-to-top'),
      screenTop: screen ? screen.getBoundingClientRect().top : null,
      headerDefaultTop: box('main .mn-header-default')?.top ?? null,
      headerBg: bg
        ? {
            top: bg.getBoundingClientRect().top,
            height: bg.getBoundingClientRect().height,
            rowTop: box('main .mn-header-bg__row')!.top,
            scrim: parseFloat(getComputedStyle(bg, '::before').height),
          }
        : null,
      welcome: welcome
        ? {
            top: welcome.getBoundingClientRect().top,
            pad: parseFloat(getComputedStyle(welcome).paddingTop),
            brandTop: box('main .mvp-welcome__brand')!.top,
          }
        : null,
    }
  })
}

// ═════════════════════ N1 — the axis the reserve is keyed on ═════════════════

test('N1 every route declares what reaches y=0; only / and /finance are artwork; a fresh /welcome is brand', () => {
  const surfaces = ROUTES.map((r) => [r, chromeFor(r).statusBar] as const)
  for (const [route, s] of surfaces) expect(['page', 'artwork'], `${route}: ${s}`).toContain(s)
  expect(surfaces.filter(([, s]) => s === 'artwork').map(([r]) => r).sort()).toEqual(['/', '/finance'])
  // The welcome's first screen is chosen in AppShell by step, not by the table.
  expect(chromeFor(WELCOME_PATH).statusBar).toBe('page')
  expect(stepOf(null)).toBe('welcome')
  expect(stepOf(undefined)).toBe('welcome')
})

// ═════════════════════ B1 — the top of every screen, in three contexts ═══════

for (const ctx of CONTEXTS) {
  test.describe(`B1 [${ctx.name}]`, () => {
    for (const target of TARGETS) {
      test(`B1 ${target} [${ctx.name}] draws no status bar and starts at the inset`, async ({ page }) => {
        await open(page, target, ctx)
        const m = await measureTop(page)
        const inset = ctx.inset
        expect(m.statusBars, 'no DS StatusBar anywhere').toBe(0)
        expect(m.scrollY).toBe(0)
        expect(m.mainTop, 'the shell starts at the top edge').toBe(0)
        const kind = kindOf(target)
        if (kind === 'artwork') {
          expect(m.surfaceToTop, 'the artwork reaches y=0').toBe(true)
          expect(m.mainPad, 'the shell does not pad an artwork route').toBe(0)
          expect(m.headerBg, 'a HeaderBg').not.toBeNull()
          expect(m.headerBg!.top, 'the photograph reaches y=0').toBe(0)
          expect(m.headerBg!.height, 'HeaderBg is the inset plus 68').toBe(inset + HEADER_BG_HEIGHT)
          expect(m.headerBg!.rowTop, 'the first row is 8 below the inset').toBe(inset + HEADER_BG_ROW_OFFSET)
          expect(m.headerBg!.scrim, 'the scrim covers exactly the inset').toBe(inset)
        } else if (kind === 'brand') {
          expect(m.surfaceToTop, 'the gradient reaches y=0').toBe(true)
          expect(m.mainPad, 'the shell does not pad the brand screen').toBe(0)
          expect(m.welcome, 'the welcome').not.toBeNull()
          expect(m.welcome!.top, 'the gradient reaches y=0').toBe(0)
          expect(m.welcome!.pad, 'the welcome pads exactly the inset').toBe(inset)
          expect(m.welcome!.brandTop, 'the content starts below the inset').toBeGreaterThanOrEqual(inset)
        } else {
          expect(m.surfaceToTop).toBe(false)
          expect(m.mainPad, 'the shell pads exactly the inset').toBe(inset)
          expect(m.screenTop, 'the screen starts at the inset').toBe(inset)
          if (kind === 'page-header') expect(m.headerDefaultTop, 'the header starts at the inset').toBe(inset)
          else expect(m.headerDefaultTop, `${target} has no header`).toBeNull()
        }
      })
    }
  })
}

// ═════════════════════ B2 — the strip's colour, installed ════════════════════

async function themeColor(page: Page): Promise<string> {
  return (await page.locator('meta[name="theme-color"]').getAttribute('content'))!.toLowerCase()
}
const INSTALLED_0: Context = { name: 'installed, inset 0', standalone: true, inset: 0 }

test('B2 installed, the strip over an artwork route is the photograph colour', async ({ page }) => {
  await open(page, '/', INSTALLED_0)
  expect(await themeColor(page)).toBe(STATUS_BAR_ARTWORK.toLowerCase())
})

test('B2 installed, the strip over a page route is the light page surface', async ({ page }) => {
  await open(page, '/settings', INSTALLED_0, 'light')
  expect(await themeColor(page)).toBe('#ffffff')
})

test('B2 installed, the strip over a page route is the dark page surface', async ({ page }) => {
  await open(page, '/settings', INSTALLED_0, 'dark')
  expect(await themeColor(page)).toBe('#000000')
})

test('B2 installed, the strip over the welcome is the gradient top stop', async ({ page }) => {
  await open(page, WELCOME_PATH, INSTALLED_0)
  const brand = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--brand-blue-600').trim().toLowerCase(),
  )
  expect(brand).toMatch(/^#[0-9a-f]{6}$/)
  expect(await themeColor(page)).toBe(brand)
})

// ═════════════════════ B3 — a tab keeps the static colour ════════════════════

test('B3 in a tab the theme-color meta stays the static value on /, /finance and /settings', async ({ page }) => {
  for (const route of ['/', '/finance', '/settings']) {
    await open(page, route, CONTEXTS[0])
    expect(await themeColor(page), route).toBe('#0358cc')
  }
})

// ═════════════════════ B4 — the scrim under the bar, where an inset exists ═══

test('B4 with a 47 px inset the HeaderBg scrim is 47 tall, over the artwork and under the row', async ({ page }) => {
  for (const route of ['/', '/finance']) {
    await open(page, route, { name: 'installed, inset 47', standalone: true, inset: 47 })
    const s = await page.evaluate(() => {
      const bg = document.querySelector('main .mn-header-bg') as HTMLElement
      const before = getComputedStyle(bg, '::before')
      const z = (sel: string) => getComputedStyle(bg.querySelector(sel) as HTMLElement).zIndex
      const probe = document.createElement('div')
      probe.style.background = 'var(--mapped-surface-overlay-default)'
      document.body.appendChild(probe)
      const overlay = getComputedStyle(probe).backgroundColor
      probe.remove()
      return {
        height: parseFloat(before.height),
        top: before.top,
        z: before.zIndex,
        background: before.backgroundColor,
        overlay,
        zArt: z('.mn-header-bg__background'),
        zContent: z('.mn-header-bg__content'),
      }
    })
    expect(s.height, route).toBe(47)
    expect(s.top, route).toBe('0px')
    expect(s.background, route).toBe(s.overlay)
    expect(Number(s.zArt), route).toBeLessThan(Number(s.z))
    expect(Number(s.z), route).toBeLessThan(Number(s.zContent))
  }
})

// ═════════════════════ B5 — the artwork strip colour is the photograph's ═════

/*
  WHY THIS EXISTS (Gate 125 Phase B, F1). B2 above READS its expectation from
  `useStatusBarColor.ts`, so it proves an artwork route WRITES the constant and
  nothing about whether the constant is RIGHT. Mutating `#1c234e` to the Gate
  44-B value `#1a2351` passed every test in this file: the failure that already
  happened once (the header changed under the photograph and the constant went
  stale until someone re-sampled it by hand).

  WHAT IT MEASURES, the way R125-7 re-sampled it: at 375 in a tab, light, with
  `.mn-header-bg__content` hidden (`visibility: hidden` keeps the layout), the
  top CSS row of `/` and `/finance` is captured at DPR 2 (750 x 2 device pixels)
  and averaged per channel. Each mean must be within 1 of the constant's channel.

  WHY ±1 AND NOT 0 (Phase B N2): averaging one CSS row (two device rows) reads
  about half a unit of red away from the one-device-row figure the constant was
  taken from. Measured (28.518, 34.782, 77.814) on `/` and (28.516, 34.771,
  77.741) on `/finance` against (28, 35, 78): within 0.52 on every channel. Do
  not widen it.

  A RE-SAMPLE THAT MOVES ANY CHANNEL BY MORE THAN 1 IS A DELIBERATE ACT: update
  the constant and the record together (R125-7), never this tolerance.
*/

/** Mean R, G, B of every pixel of an 8-bit, non-interlaced RGB or RGBA PNG (the five scanline filters,
 *  `node:zlib` only). Returns the header's dimensions so a test can assert what it captured. */
function pngMeans(png: Buffer): { width: number; height: number; mean: [number, number, number] } {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  expect(png.subarray(0, 8).equals(signature), 'a PNG signature').toBe(true)
  let width = 0
  let height = 0
  let colorType = -1
  const idat: Buffer[] = []
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at)
    const type = png.toString('latin1', at + 4, at + 8)
    const data = png.subarray(at + 8, at + 8 + length)
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      expect(data[8], 'bit depth').toBe(8)
      colorType = data[9]
      expect(data[12], 'interlace method').toBe(0)
    } else if (type === 'IDAT') {
      idat.push(data)
    }
    at += 12 + length
  }
  expect([2, 6], 'colour type (2 RGB, 6 RGBA)').toContain(colorType)
  const bpp = colorType === 6 ? 4 : 3
  const stride = width * bpp
  const raw = inflateSync(Buffer.concat(idat))
  expect(raw.length, 'inflated size').toBe(height * (stride + 1))
  const rows: Buffer[] = []
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)))
    const prior = y > 0 ? rows[y - 1] : Buffer.alloc(stride)
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0
      const b = prior[i]
      const c = i >= bpp ? prior[i - bpp] : 0
      let add = 0
      if (filter === 1) add = a
      else if (filter === 2) add = b
      else if (filter === 3) add = (a + b) >> 1
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      } else expect(filter, 'a PNG scanline filter 0..4').toBe(0)
      line[i] = (line[i] + add) & 0xff
    }
    rows.push(line)
  }
  const sum = [0, 0, 0]
  for (const line of rows) {
    for (let x = 0; x < width; x++) {
      for (let ch = 0; ch < 3; ch++) sum[ch] += line[x * bpp + ch]
      if (bpp === 4) expect(line[x * bpp + 3], 'an opaque pixel').toBe(255)
    }
  }
  const n = width * height
  return { width, height, mean: [sum[0] / n, sum[1] / n, sum[2] / n] }
}

test('B5 the artwork strip colour is the photograph\'s top row at 375 (R125-7)', async ({ page }) => {
  const want = [1, 3, 5].map((i) => parseInt(STATUS_BAR_ARTWORK.slice(i, i + 2), 16))
  const names = ['red', 'green', 'blue']
  for (const route of ['/', '/finance']) {
    await open(page, route, CONTEXTS[0])
    await finishAnimations(page)
    const content = page.locator('.mn-header-bg__content')
    await expect(content, `${route}: exactly one .mn-header-bg__content to hide`).toHaveCount(1)
    await content.evaluate((el) => {
      ;(el as HTMLElement).style.visibility = 'hidden'
    })
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: DEFAULT_VIEWPORT.width, height: 1 }, scale: 'device' })
    const got = pngMeans(png)
    expect({ width: got.width, height: got.height }, `${route}: one CSS row at DPR ${DEVICE_SCALE_FACTOR}`).toEqual({
      width: DEFAULT_VIEWPORT.width * DEVICE_SCALE_FACTOR,
      height: DEVICE_SCALE_FACTOR,
    })
    for (let ch = 0; ch < 3; ch++) {
      expect(
        Math.abs(got.mean[ch] - want[ch]),
        `${route}: mean ${names[ch]} ${got.mean[ch].toFixed(3)} is more than 1 from ${STATUS_BAR_ARTWORK} (${want[ch]})`,
      ).toBeLessThanOrEqual(1)
    }
  }
})

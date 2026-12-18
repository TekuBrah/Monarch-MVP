import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, type Page } from '@playwright/test'
import { BUDGETS } from '../src/data/budgets'
import { COMMITMENTS } from '../src/data/commitments'
import { HOLDINGS } from '../src/data/holdings'
import { GOALS } from '../src/data/goals'
import { RECIPIENTS } from '../src/data/recipients'
import { CRYPTO_RECIPIENTS } from '../src/data/cryptoRecipients'
import { BANK_DIRECTORY } from '../src/data/bankDirectory'
import { TRANSACTIONS, TRANSACTION_CATEGORIES } from '../src/data/transactions'
import {
  CRYPTO_UNITS_PER_TOKEN,
  buildSend,
  cryptoFee,
  cryptoQuantityForSen,
  cryptoUnits,
  cryptoWalletTotal,
  holdingsAfterCryptoSend,
  recategorised,
  recategorisedAllFrom,
  toSen,
  transferDetailsFrom,
  walletHoldings,
  withCategoryRule,
} from '../src/data/derive'
import { CRYPTO_HOLDINGS, CRYPTO_WALLETS } from '../src/data/accounts'
import { formatMyr, formatQuantity } from '../src/data/format'
import type { Goal, TransactionCategoryId, UserRecipient } from '../src/data/types'
import { GOAL_PLACEHOLDER_IMAGE } from '../src/config/media'
import { toStored } from '../src/persistence/boundary'
import { SCHEMA_VERSION, type StoredMeta } from '../src/persistence/schema'
import { seedFingerprint, seedState, type AppState } from '../src/persistence/seed'
import { THEME_STORAGE_KEY } from '../src/theme/themePreference'
import { ONBOARDED_STORAGE_KEY } from '../src/onboarding/onboardingFlag'
import {
  HEADLINE_DRAWN,
  HEADLINE_LARGE_FIRST,
  HEADLINE_LOW_ACTIVITY,
  HEADLINE_NEW_ACCOUNT,
} from '../src/flows/transfer/riskCopy'
import { capturedImageName } from './capture'

/**
 * Shared harness for the Gate 7 specs, extended at Gate 9 to cover tab state.
 *
 * Everything here is DERIVED, never transcribed. The route list comes from the
 * router source and the holdings data; the tab list comes from the screen
 * sources; the themes come from the app's own toggle. A test that hardcodes
 * what it is supposed to be checking is a test that passes after the thing it
 * checks has been deleted.
 */

/** The two themes `ThemeProvider` can be in. */
export const THEMES = ['light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

/**
 * THE VIEWPORT AXIS — a peer of THEMES, deliberately NOT folded into WALK.
 *
 * Folding the viewport into `WALK` was the obvious-looking design and it is
 * the wrong one: `WALK` is consumed by `routes.spec.ts` and
 * `section-headers.spec.ts` too, and neither has anything to say about width.
 * They would have doubled along with it, taking the suite from 174 tests to
 * 264 to learn nothing. As a peer axis, only `visual.spec.ts` iterates it.
 *
 * ONE PLAYWRIGHT PROJECT, NOT TWO. A second project would have been the other
 * obvious design, and it decorates the baseline filename with the project name
 * for free. It also breaks the baseline guard: a spec with no project filter
 * runs ONCE PER PROJECT, so `baselines.spec.ts` would run twice, each run
 * deriving only its own project's names and seeing the other project's files
 * as orphans. Both runs fail. With one project that failure mode cannot arise.
 *
 * HEIGHT IS HELD CONSTANT AT 812 ON PURPOSE. This gate adds a WIDTH, and a
 * baseline difference has to be attributable to the one thing that changed.
 * 430x932 is the real device size, but varying both axes at once would make
 * every diff ambiguous. Height was separately measured to leave the scrim
 * runway invariant (D=89, alpha 65.2% at 812/844/932/1024).
 *
 * WHY 430 AND NOT 390. Figma authors this app exclusively at 375 — there is no
 * 390 frame anywhere in the file — and the width axis has exactly two regimes,
 * because the DS ships exactly one breakpoint at 768. Every width from 376 to
 * 767 therefore exercises the same facts, so 390 buys nothing 430 does not.
 *
 * 430 wins on two counts that 390 cannot match:
 *
 *   1. It is the PROPOSED FRAME WIDTH, so when the frame cap lands there is
 *      already a baseline at exactly the width where the cap engages.
 *   2. It KEEPS THE CAROUSEL OVERFLOWING. Measured: the Smart Insights
 *      scroller has scrollWidth 543 against clientWidth 375/390/430, but at
 *      768 it is 768 against 768 — it fits, the snap goes inert, and
 *      `scroll-padding-left` is never exercised. A viewport at or above 768
 *      would SILENTLY STOP COVERING Gate 14's fix, which is the opposite of
 *      what adding coverage is for.
 *
 * Fix 3c is also invisible at 375 and visible here: three tiles cap at 109px
 * and already fill the 343px column exactly, which is an arithmetic accident
 * of 375. At 430 they render 127.33/127.34/127.33.
 */
export const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 430, height: 812 },
] as const
export type Viewport = (typeof VIEWPORTS)[number]

/**
 * The viewport every NON-visual spec runs at, and the one `playwright.config`
 * declares. Exported so the config and the honesty guard read the SAME object
 * rather than two literals that agree today.
 */
export const DEFAULT_VIEWPORT = VIEWPORTS[0]

/** Pinned DPR. The guard exists mostly to catch this being silently lost. */
export const DEVICE_SCALE_FACTOR = 2

/**
 * GATE 120. The dev server's origin — `playwright.config.ts`'s `baseURL` reads
 * this, and so does the storage state below, so the two cannot disagree.
 */
export const APP_ORIGIN = 'http://localhost:5174'

/**
 * GATE 120 (R120-9): EVERY CONTEXT STARTS WITH THE WELCOME DONE. The shell
 * replaces any route with `/welcome` on a device without this key (R120-2), so
 * without it every walk state would photograph the welcome. Applied once per
 * context as the config's `storageState` — not as an init script, which would
 * re-set it on every reload and put the flag back under a test that removes it
 * and reloads, and would not reach specs that navigate without `gotoRoute`.
 * `onboarding.spec.ts` opts out with an empty storage state.
 */
export const ONBOARDED_STORAGE_STATE = {
  cookies: [],
  origins: [{ origin: APP_ORIGIN, localStorage: [{ name: ONBOARDED_STORAGE_KEY, value: '1' }] }],
}

/* ═══════════════════════════════════════════════════════════════════════════
   SOURCE DERIVATION
   ═══════════════════════════════════════════════════════════════════════════

   Gate 7 derived ROUTES from the router by READING App.tsx and transcribing
   the result into a literal. Gate 9 needs the same trick for tabs, and a
   transcribed tab list has exactly the failure mode CLAUDE.md names for a
   transcribed route list: it goes quietly green the day a tab is renamed.

   So the router table and the tab tables are both PARSED from source at
   collection time. Playwright generates its test list synchronously, before a
   browser exists, so a runtime enumeration (asking the DOM what tabs it has)
   cannot produce the test list — but it CAN check it, and it does:
   `assertTabEnumerationMatchesDom` compares this parse against the rendered
   `[role="tab"]` set on every route in the walk. A parse that drifts fails
   loudly there rather than silently shrinking the suite.
   ═══════════════════════════════════════════════════════════════════════════ */

const SRC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src')

function readSource(absPath: string): string {
  try {
    return readFileSync(absPath, 'utf8')
  } catch (cause) {
    throw new Error(
      `harness: could not read ${absPath}. The source derivation is anchored at ` +
        `${SRC_DIR}; if the tree moved, fix the anchor rather than hand-writing the lists.`,
      { cause },
    )
  }
}

/**
 * Block and line comments removed.
 *
 * App.tsx and the screen files are heavily commented, and those comments talk
 * about routes and tabs in prose. Parsing them would invent entries.
 * `(^|[^:])` guards the line-comment strip against `https://` inside a string.
 */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

/** `'./flows/homepage/HomepageScreen'` (as imported by src/App.tsx) -> abs path. */
function resolveLocalModule(specifier: string): string | null {
  if (!specifier.startsWith('.')) return null
  const base = resolve(SRC_DIR, specifier)
  for (const candidate of [`${base}.tsx`, `${base}.ts`, `${base}/index.tsx`]) {
    try {
      readFileSync(candidate, 'utf8')
      return candidate
    } catch {
      /* try the next extension */
    }
  }
  return null
}

/** Named + default imports of a module, mapped local-name -> module specifier. */
function parseImports(source: string): Map<string, string> {
  const map = new Map<string, string>()
  const re = /import\s+(?:type\s+)?(?:(\w+)\s*(?:,\s*)?)?(?:\{([^}]*)\})?\s*from\s*'([^']+)'/g
  for (const [, defaultName, namedList, specifier] of source.matchAll(re)) {
    if (defaultName) map.set(defaultName, specifier)
    for (const raw of (namedList ?? '').split(',')) {
      const name = raw.trim().split(/\s+as\s+/).pop()?.trim()
      if (name) map.set(name, specifier)
    }
  }
  return map
}

interface RouteEntry {
  /** The router path, leading slash added; `:param` segments still present. */
  path: string
  /** The component rendered as this route's `element`. */
  component: string
  /** Absolute path of that component's source file, when it is a local module. */
  sourceFile: string | null
}

/**
 * THE ROUTER TABLE, parsed from `src/App.tsx`.
 *
 * Split on `<Route`, then for each declaration read `path="…"` / `index` out of
 * the head and the first capitalised JSX tag out of `element={…}`. The pathless
 * layout route (`<Route element={<AppShell />}>`) has neither, so it drops out
 * on its own.
 */
function parseRouteTable(): RouteEntry[] {
  const appPath = resolve(SRC_DIR, 'App.tsx')
  const source = stripComments(readSource(appPath))
  const imports = parseImports(source)

  const entries: RouteEntry[] = []
  for (const chunk of source.split(/<Route\b/).slice(1)) {
    const elementAt = chunk.indexOf('element={')
    const head = elementAt >= 0 ? chunk.slice(0, elementAt) : chunk

    const pathMatch = /\bpath="([^"]+)"/.exec(head)
    const isIndex = /(?:^|\s)index(?:\s|$)/.test(head)
    if (!pathMatch && !isIndex) continue // the pathless layout route

    const component = elementAt >= 0
      ? /<\s*([A-Z][A-Za-z0-9_]*)/.exec(chunk.slice(elementAt))?.[1]
      : undefined
    if (!component) {
      throw new Error(
        `harness: a <Route> in src/App.tsx declares ${pathMatch?.[1] ?? 'index'} with no ` +
          `parseable element component. The derivation is what is wrong — fix it here.`,
      )
    }

    const path = isIndex ? '/' : `/${pathMatch![1].replace(/^\//, '')}`
    const specifier = imports.get(component)
    entries.push({
      path,
      component,
      sourceFile: specifier ? resolveLocalModule(specifier) : null,
    })
  }

  if (entries.length === 0) {
    throw new Error('harness: parsed zero routes out of src/App.tsx — the derivation is broken.')
  }
  return entries
}

export const ROUTE_TABLE: RouteEntry[] = parseRouteTable()

/**
 * EVERY REACHABLE ROUTE.
 *
 * `ROUTE_TABLE` expanded over the data behind its one parameterised path.
 * `HoldingDetailScreen` redirects any id it cannot find to /finance, so a
 * hand-written list would go quietly green the day a holding is renamed. Add a
 * tenth holding and this walk grows a route by itself.
 *
 * WHAT IS NOT A ROUTE, and therefore not expanded here: the Homepage's four
 * tabs and the Finance screen's five. Those are in-screen `useState`, by Flow 1
 * §3 and Flow 7 B7 — the URL never changes. As of Gate 9 they are covered by
 * `WALK` below rather than being a hole in the net.
 */
export const ROUTES: string[] = ROUTE_TABLE.flatMap(({ path }) => {
  if (!path.includes(':')) return [path]
  if (path === '/finance/holding/:holdingId') {
    return HOLDINGS.map((h) => `/finance/holding/${h.id}`)
  }
  // Gate 69 — Flow 10's drilldown, one route per SEEDED budget. Expanded over
  // `BUDGETS` rather than listed, for the same reason as the holdings above.
  if (path === '/finance/budget/:budgetId') {
    return BUDGETS.map((b) => `/finance/budget/${b.id}`)
  }
  // Gate 78 - Flow 11's goal drilldown, one route per SEEDED goal. Expanded
  // over `GOALS` rather than listed, for the same reason as the holdings and
  // the budgets above: a hand-written list would go quietly green the day a
  // goal is renamed, and `GoalDetailScreen` redirects any id it cannot find.
  if (path === '/finance/plans/goals/:goalId') {
    return GOALS.map((g) => `/finance/plans/goals/${g.id}`)
  }
  // Gate 80 - Flow 11's commitment drilldown, one route per SEEDED commitment.
  //
  // TOTAL OVER `COMMITMENTS`, NOT A HAND-PICKED SUBSET, which is what every
  // other expansion above does and what this function's own error message
  // argues for. The Flow 11 plan carried "2 commitments (Internet, which
  // carries the banner, and one without)"; that was written before the count
  // was known to be seven and before the screen was known to have FOUR shapes
  // rather than two - a brand-logo hero and a tinted-icon-badge hero, each
  // with and without an offer. Two states cannot see four shapes, and a
  // hand-written pair would go quietly green the day a commitment is renamed.
  if (path === '/finance/plans/commitments/:commitmentId') {
    return COMMITMENTS.map((c) => `/finance/plans/commitments/${c.id}`)
  }
  // Gate 93 - Flow 4's amount screen, one route per recipient. TOTAL OVER
  // `RECIPIENTS` (R93-10), Gate 80's rule: a logo row and a photo row are two
  // shapes of the To field, and a hand-picked pair would go quietly green the day
  // a recipient is renamed.
  // Gate 96 - Flow 5's Select Token, one route per crypto contact. TOTAL OVER
  // `CRYPTO_RECIPIENTS` (R96-9), for the same reason as the amount screen below.
  if (path === '/transfer/crypto/:recipientId') {
    return CRYPTO_RECIPIENTS.map((r) => `/transfer/crypto/${r.id}`)
  }
  // Gate 98 - Flow 5's amount screen. EXPANDED OVER NOTHING, and that is the
  // done route's reasoning (below) applied to a draft: the contact lives in the
  // transfer draft, not the URL (R96-9), so a cold navigation to this path has
  // no contact and REPLACES itself with the Crypto tab — six routes here would
  // photograph that tab six times. The screen is walked through the
  // `amount-<token>` overlay states, which reach it from Select Token.
  if (path === '/transfer/crypto/send/:tokenId') {
    return []
  }
  if (path === '/transfer/send/:recipientId') {
    return RECIPIENTS.map((r) => `/transfer/send/${r.id}`)
  }
  // Gate 93 - the success page, one route per SEEDED SEND. There are none: no
  // seeded row carries a `recipientId`, and a written send's id is random, so it
  // could not be listed here anyway. Expanded over the data all the same, so the
  // day the seed gains a send the walk grows a route by itself; until then the
  // page is photographed through `[overlay:sent]`, which writes one.
  if (path === '/transfer/done/:transactionId') {
    return TRANSACTIONS.filter((t) => t.recipientId).map((t) => `/transfer/done/${t.id}`)
  }
  throw new Error(
    `harness: parameterised route "${path}" has no expansion. Every :param must be ` +
      `expanded over the data that backs it, or the walk silently skips the screen.`,
  )
})

/* ───────────────────────────────────────────────────────────────────────────
   TABS
   ─────────────────────────────────────────────────────────────────────────── */

export interface TabState {
  id: string
  label: string
}

export interface TabbedScreen {
  /** The route whose element renders this tab bar. */
  route: string
  /** Repo-relative source file the tabs were parsed out of. */
  source: string
  /** The name of the `TabItem[]` constant, checked to be the one passed to `Tabs`. */
  constName: string
  tabs: TabState[]
  defaultTabId: string
}

/**
 * Parse one screen's tab bar, or return null if it has no `Tabs`.
 *
 * Three things must agree or this throws, because each of them silently
 * shrinking the walk is the failure this gate exists to remove:
 *   - the file renders `<Tabs` and declares a `TabItem[]` constant,
 *   - that constant is the one handed to `tabs={…}`,
 *   - the `useState<string>('…')` initialiser names one of its ids.
 */
function parseTabbedScreen(route: string, absPath: string): TabbedScreen | null {
  const raw = readSource(absPath)
  const source = stripComments(raw)
  const rendersTabs = /<Tabs[\s/>]/.test(source)

  const arrayMatch = /const\s+(\w+)\s*:\s*TabItem\[\]\s*=\s*\[([\s\S]*?)\n\]/.exec(source)
  if (!arrayMatch) {
    if (rendersTabs) {
      throw new Error(
        `harness: ${absPath} renders <Tabs> but no "const X: TabItem[] = [...]" could be ` +
          `parsed out of it. The tab walk would silently skip this screen.`,
      )
    }
    return null
  }
  const [, constName, body] = arrayMatch

  const tabs: TabState[] = Array.from(
    body.matchAll(/\{\s*id:\s*'([^']+)'\s*,\s*label:\s*'([^']+)'\s*\}/g),
    ([, id, label]) => ({ id, label }),
  )
  if (tabs.length < 2) {
    throw new Error(
      `harness: parsed ${tabs.length} tab(s) out of ${constName} in ${absPath}. ` +
        `A tab bar has at least two; the derivation is what is wrong.`,
    )
  }

  if (!new RegExp(`tabs=\\{${constName}\\}`).test(source)) {
    throw new Error(
      `harness: ${constName} in ${absPath} is never passed as tabs={${constName}} — ` +
        `the parsed list is not the list the screen renders.`,
    )
  }

  /*
    The default tab is the literal `useState<string>` resolves to on a plain
    mount. GATE 69 widened this to also read a lazy initialiser whose FALLBACK is
    a literal — `useState<string>(() => requestedFinanceTab(...) ?? 'overview')`
    — because `FinanceScreen` now honours a tab handed over in router location
    state (the budget drilldown's Back). The walk navigates without location
    state, so the fallback IS what it lands on; the literal is still required.
  */
  const defaultTabId = Array.from(
    source.matchAll(
      /useState<string>\(\s*(?:\(\)\s*=>[^;]*?\?\?\s*)?'([^']+)'\s*,?\s*\)/g,
    ),
    ([, id]) => id,
  ).find((id) => tabs.some((t) => t.id === id))
  if (!defaultTabId) {
    throw new Error(
      `harness: no useState<string>('<tabId>') in ${absPath} initialises to one of ` +
        `${tabs.map((t) => t.id).join(', ')}. The default tab cannot be identified.`,
    )
  }

  if (route.includes(':')) {
    throw new Error(
      `harness: tabbed screen on parameterised route "${route}". The tab walk would ` +
        `cover one expansion only — expand it explicitly before relying on this.`,
    )
  }

  return {
    route,
    source: relative(resolve(SRC_DIR, '..'), absPath).replace(/\\/g, '/'),
    constName,
    tabs,
    defaultTabId,
  }
}

/**
 * EVERY TABBED SCREEN IN THE ROUTER, derived.
 *
 * Note the reach of this: it finds tab bars declared in the file a route
 * renders directly. A tab bar nested deeper (inside a panel component) would
 * not be parsed — and would be caught anyway by
 * `assertTabEnumerationMatchesDom`, which compares this list against the actual
 * `[role="tab"]` set in the DOM on every route the walk visits.
 */
export const TABBED_SCREENS: TabbedScreen[] = ROUTE_TABLE.flatMap((entry) =>
  entry.sourceFile ? (parseTabbedScreen(entry.path, entry.sourceFile) ?? []) : [],
)

/** The tab ids a given route is expected to render, `[]` when it has no tabs. */
export function expectedTabIds(route: string): string[] {
  return TABBED_SCREENS.find((s) => s.route === route)?.tabs.map((t) => t.id) ?? []
}

/* ───────────────────────────────────────────────────────────────────────────
   OVERLAYS
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * AN OVERLAY IS NOT AN AXIS. It is an explicit, enumerated addition to `WALK`.
 *
 * The viewport became a first-class axis at Gate A because every state
 * genuinely exists at every viewport — the cross product is TOTAL, and every
 * cell of it is reachable. Overlays are the opposite case, and the distinction
 * is not stylistic:
 *
 *   - MOST STATES HAVE NO OVERLAY. 21 of the 23 states below open nothing.
 *   - THE ONES THAT DO HAVE *SPECIFIC* OVERLAYS. "Set Maturity Reminder" exists
 *     on the fixed deposit and nowhere else: `holdingFields` returns
 *     `actions: NO_ACTIONS` for five of the nine holding types, and
 *     `HoldingDetailScreen` does not render the bottom action bar at all when
 *     both flags are false.
 *
 * So `WALK x OVERLAYS` would multiply 21 states by every overlay in the app and
 * produce a large set of cells that CANNOT BE REACHED — a control that is not
 * on the screen cannot be clicked — and that should never be rendered. Every
 * one of them would then have to be excluded by hand, which is the list below
 * with the sign flipped and a great deal more machinery around it.
 *
 * THE TEST FOR A FUTURE SESSION: if you find yourself writing a nested loop
 * over overlays, you have taken the wrong turn. Write the state down.
 */
/**
 * ONE INTERACTION PERFORMED INSIDE AN OPEN DIALOG, BEFORE IT IS CONFIRMED.
 *
 * WHY THIS EXISTS: `confirm` is a single click, which is enough for a modal
 * whose default state is already the state worth capturing — the reminder
 * modal seeds its own first preset, so confirming it straight away is a real
 * user path. THE FILTER SHEET IS NOT LIKE THAT. Its draft opens at whatever
 * filter is in force, so confirming it immediately applies what was already
 * applied and captures nothing new. Reaching a FILTERED ledger means setting
 * facets first, and there is no honest way to do that in one click.
 *
 * SAME DISCIPLINE AS EVERY OTHER STEP IN THIS HARNESS: a real control is
 * located, asserted to carry its declared name, and then operated the way a
 * user operates it. Nothing here sets React state, and nothing writes to the
 * DOM. That is the whole reason this is a list of interactions rather than a
 * seeded initial filter — a test that poked `setFilter` would be verifying a
 * state the app may have no way of reaching.
 *
 * EVERY STEP ASSERTS ITS OWN EFFECT. Without `settlesOn`/`settlesText` a step
 * that silently did nothing — a chip that moved, a field that stopped
 * accepting input — would leave the sequence running on to `confirm` and
 * minting a baseline of the WRONG filter, which is exactly the failure a
 * screenshot cannot report. Both steps below settle on the Apply button,
 * whose label is a live count of the rows the pending filter matches; it is
 * the sheet's own read-out of its draft, so asserting it is asserting the
 * draft.
 */
export interface PrepareStep {
  /** CSS selector for the control. Playwright's engine, so `:has-text()` works. */
  control: string
  /** The accessible name it must carry. Asserted BEFORE it is operated. */
  controlName: string
  /**
   * `click` presses it; `fill` types `value` into it; `chooseFiles` presses it
   * and answers the OS file picker it raises with `value`; `scrollToEnd` (Gate
   * 116, R116-17) scrolls the control — itself a scroll region — to its end, and
   * settles once it is there with `settlesOn` wholly in view.
   *
   * ── WHY `chooseFiles` CLICKS A BUTTON RATHER THAN TOUCHING THE INPUT ───────
   *
   * Gate 50 added it, and the obvious implementation — locate the
   * `<input type="file">` and call `setInputFiles` on it — was rejected. Two
   * reasons, and the second is the one that decided it:
   *
   *  1. The input is `hidden`, so it is out of the accessibility tree and
   *     carries no accessible name for `controlName` to assert. Every other
   *     prepare step proves it reached the right control before operating it;
   *     that one could not.
   *  2. IT WOULD SKIP THE WIRING. The thing under test is that pressing "Photo
   *     Gallery" reaches the file input at all. Poking the input directly
   *     asserts the handler while bypassing the button that is supposed to
   *     invoke it — so the surface could stop opening the picker entirely and
   *     the suite would still pass.
   *
   * `page.waitForEvent('filechooser')` intercepts the picker the real click
   * raises, so the harness exercises the user's own path and the OS dialog —
   * which is not in the page and cannot be screenshotted by anything — never
   * actually opens.
   */
  action: 'click' | 'fill' | 'chooseFiles' | 'scrollToEnd'
  /**
   * The text to type (`fill`), or the repo-relative path of the file to hand to
   * the picker (`chooseFiles`). Meaningless for `click`.
   */
  value?: string
  /** What must exist afterwards — asserted present EXACTLY once. */
  settlesOn: string
  /** The text that surface must carry, so a step that half-worked still fails. */
  settlesText: string
}

export interface OverlayState {
  /** Slug component and test-name suffix. Unique within its route + tab. */
  id: string
  /**
   * CSS selector for the control that OPENS it.
   *
   * AN OVERLAY IS OPENED THROUGH ITS OWN CONTROL, never by setting React state
   * and never by writing to the DOM — the same discipline that makes
   * `gotoRoute` reach dark through the app's own stored preference instead of
   * writing `data-theme` (a click on the shell's theme toggle until Gate 87), and
   * `activateTab` click the tab instead of poking `selectedId`. `openModal`
   * lives in `useState` inside `HoldingDetailScreen`; a test that poked it
   * would be verifying a state the app may not think it is in.
   */
  control: string
  /** The label that control must carry. Asserted BEFORE the click. */
  controlLabel: string
  /**
   * The dialog's accessible name. Asserted AFTER it opens, which is what makes
   * this a check that the RIGHT overlay opened rather than merely that one did.
   *
   * IT IS THE DIALOG THE CONTROL OPENS, NOT NECESSARILY THE ONLY ONE OPEN AT
   * CAPTURE — see `opens` and `dialogs`, which are the two lists this scalar is
   * the default for.
   */
  title: string
  /**
   * THE DIALOGS EXPECTED IMMEDIATELY AFTER THE OPENING CLICK, in DOM order, by
   * accessible name. Optional; absent means `[title]`.
   *
   * `[]` declares that the control opens a surface that is NOT a dialog — the
   * full-screen (b) case below — and requires `settlesOn`.
   *
   * THIS IS A SEPARATE FIELD FROM `dialogs` BECAUSE THE TWO ARE READ AT
   * DIFFERENT MOMENTS, and collapsing them was the first thing tried here and
   * was wrong. `prepare` steps run AFTER the opening settle, so a state whose
   * second stack is opened by a prepare step has ONE dialog open when the settle
   * assertion runs and TWO at capture. One field would have had to be loose
   * enough to be true at both moments, which is precisely the loosening this
   * whole change must not make.
   */
  opens?: string[]
  /**
   * THE ACCESSIBLE NAMES OF EVERY `[role="dialog"]` EXPECTED OPEN AT CAPTURE, in
   * DOM order.
   *
   * Optional. Absent means `opens` — i.e. `[title]` — which is the shape all
   * seven states before Gate 50-A had and the shape `expectedDialogs()` still
   * derives for them, so nothing was restated to widen this.
   *
   * ── WHY A LIST AND NOT A COUNT ──────────────────────────────────────────────
   *
   * The old contract was "EXACTLY ONE modal dialog", and it existed to catch a
   * LEAKED overlay: one left open by an earlier interaction, or one the app
   * opens on mount, which no other assertion in the suite can see and which
   * would quietly appear in a baseline as though it belonged. Flow 9 breaks the
   * count on two INDEPENDENT grounds, and neither is a leak:
   *
   *   (a) "add receipt" renders TWO complete overlay stacks — two Blankets, two
   *       panels, the transaction sheet's content fully visible behind the
   *       second. A faithful implementation genuinely has two open dialogs.
   *   (b) The Camera surface is a FULL SCREEN carrying no dialog at all, so its
   *       honest expectation is ZERO — which the old contract cannot express
   *       either, since `toHaveCount(0)` is what it uses to mean "no overlay
   *       state here".
   *
   * A count would admit (a) by being loosened to `>= 1`, and that is exactly the
   * loosening this must not be: `>= 1` cannot tell two intended stacks from one
   * intended stack plus one leak. Naming the dialogs keeps the invariant EXACT
   * in both directions at every arity — see `expectedDialogs`.
   *
   * `[]` IS LEGAL AND REQUIRES `settlesOn`. A state expecting no dialog would
   * otherwise pass on a blank screen, which is the failure `confirm.settlesOn`
   * already exists to prevent for confirmed states. Enforced, not documented:
   * `openOverlay` throws on an empty expectation with no `settlesOn`.
   */
  dialogs?: string[]
  /**
   * WHAT MUST BE PRESENT EXACTLY ONCE when the expected dialog list is EMPTY and
   * there is no `confirm`.
   *
   * The full-screen (b) case above. It is the same job `confirm.settlesOn` does
   * — assert the surface the state exists to capture is actually there — for a
   * surface that was never a dialog rather than one a confirm click closed.
   * Required in that case and ignored in every other, because a state that names
   * its dialogs has already asserted its surface by naming it.
   */
  settlesOn?: string
  /**
   * OPTIONAL SECOND CLICK, and the state it leaves behind.
   *
   * Some surfaces are reachable only THROUGH a dialog rather than IN one. The
   * success toast is the case that forced this: ToastMobile is rendered by
   * HoldingDetailScreen only once a preset modal's footer button has fired
   * onConfirm, and that same handler calls onClose — so the dialog is GONE by
   * the time the toast exists. A state that stopped at the open dialog could
   * never reach it.
   *
   * WHY AN EXTRA STEP ON AN OVERLAY STATE RATHER THAN A NEW AXIS: the same
   * argument that made an overlay an enumerated entry instead of a cross
   * product. A confirm control exists on exactly the states that declare a
   * preset modal; no other screen has anything "confirm" could mean, so a
   * confirm axis would be almost entirely holes.
   *
   * THE SETTLE TARGET IS ASSERTED, NOT ASSUMED. Without settlesOn this would
   * click a button and screenshot whatever happened to be on screen, which is
   * how a silently-broken flow earns a baseline that looks fine.
   */
  /**
   * ORDERED INTERACTIONS RUN INSIDE THE OPEN DIALOG, BEFORE `confirm`.
   *
   * Optional, and only the filter sheet uses it today. See `PrepareStep` for
   * why a single `confirm` click could not reach a filtered ledger.
   *
   * IT RUNS AFTER THE OPEN ASSERTIONS AND BEFORE THE CONFIRM ONES, so a state
   * that declares `prepare` without `confirm` is legal and simply leaves the
   * dialog open in a prepared state. Nothing declares that shape yet; it is
   * not forbidden because there is no reason to forbid it.
   */
  prepare?: PrepareStep[]
  /**
   * WHAT THE EXTRACTION SEAM ANSWERS WITH IN THIS STATE, AT ONCE — Gate 60.
   *
   * Every walk state runs `installExtractionStub`, whose promise never settles,
   * so no state could photograph what a capture looks like AFTER it has been
   * read. This is the change that stub's own note asks for when a gate needs
   * that: resolve to a FIXED value, never let the app's own stub or the real
   * engine run. It is written onto `window.__monarchExtractReceipt` after
   * navigation and before the opening click; `extract.ts` reads it at call
   * time. The contract "walk states never invoke a real engine" still holds.
   */
  extraction?: Record<string, unknown>
  confirm?: {
    /** CSS selector for the control that CONFIRMS. Clicked, never simulated. */
    control: string
    /** The label that control must carry. Asserted BEFORE the click. */
    controlLabel: string
    /**
     * What must remain once the dialog has closed. Asserted present EXACTLY
     * once AND the dialog asserted gone — both, because "the toast appeared"
     * and "the modal left" are different failures.
     */
    settlesOn: string
    /**
     * TEXT that surface must carry, so the RIGHT toast is caught.
     *
     * Text and not an accessible name, and that is measured rather than
     * stylistic: ToastMobile renders role="status" aria-live="polite" with NO
     * aria-label, so its accessible name computes EMPTY and toHaveAccessibleName
     * would pass against any toast at all — including the wrong one.
     */
    settlesText: string
    /**
     * WHERE THE CONFIRM LEAVES THE APP, WHEN IT NAVIGATES — Gate 71.
     *
     * Deleting a budget happens on the drilldown and lands on `/finance`'s
     * Budget tab, so the state's `route` (where it STARTS) is not the screen it
     * CAPTURES. Absent means the confirm stays on `route`, which is every state
     * before Gate 71. Present, `openOverlay` asserts the URL's path arrived here,
     * and `assertTabEnumerationMatchesDom` checks the tab bar against THIS
     * route and tab rather than against the starting route — a tab bar
     * appearing on a screen the parse thinks has none would otherwise fail a
     * correct state.
     */
    landsOn?: { route: string; tab: TabState | null }
  }
}

export interface WalkState {
  route: string
  /**
   * `null` = the screen exactly as it loads: its DEFAULT tab, or no tabs at all.
   * Non-null = a tab that must be activated through its own control first.
   */
  tab: TabState | null
  /**
   * `null` = nothing overlaid. Non-null = an overlay that must be opened
   * through its own control once the route (and tab) have settled.
   *
   * Spelled as an explicit `null` on the 21 states that have none, for the same
   * reason `tab` is: a state that opens nothing should SAY that it opens
   * nothing, so every construction site is forced to have considered it.
   */
  overlay: OverlayState | null
  /**
   * Gate 88. Absent = the app starts from the seed, as every state did before.
   * Present = the STORED data the app reopens with, written before the page
   * loads — see `StorePreset` and `installStorePreset`.
   *
   * OPTIONAL RATHER THAN AN EXPLICIT `null`, UNLIKE `tab` AND `overlay` (fork
   * F5). Those two are spelled out on every construction site so each is forced
   * to consider them; a store preset is the rare case — four states, appended in
   * `STORE_STATES` — and adding `store: null` to ~50 literals would be noise
   * that proves nothing.
   */
  store?: StorePreset
}

/**
 * STORED DATA A WALK STATE REOPENS WITH — Gate 88.
 *
 * The empty states exist only once a tester has deleted things, and since Gate
 * 85 a delete persists. So the honest way to photograph one is the way a tester
 * meets it: reopen the app on a store that already holds the emptied data.
 *
 * `edit` RECEIVES THE APP'S OWN SEED STATE AND RETURNS A CHANGED COPY, and the
 * stored snapshot is built from it by the app's own `toStored`, with the app's
 * `SCHEMA_VERSION` and `seedFingerprint()` — nothing is retyped, so the snapshot
 * cannot drift from the store's format and classifies as `ok` on hydrate.
 *
 * WHY NOT DRIVE THE DELETE CONTROLS INSIDE THE WALK: every delete leaves a
 * screen toast with no timer, which would sit in the baseline; goal and budget
 * deletes navigate away; and emptying receipts is ten open-delete-confirm
 * cycles. The behaviour spec (`empty-states.spec.ts`) still empties every list
 * through the real controls — the walk photographs the RESULT.
 */
export interface StorePreset {
  /** Joins the slug and the title, after the tab: `finance-receipts-emptied`. */
  id: string
  edit: (state: AppState) => AppState
}

/**
 * The app's notion of "now", pinned.
 *
 * `src/data/today.ts` computes `TODAY = new Date()` AT MODULE LOAD, and the
 * fixed deposit's dates, the remaining-tenure count and the net-worth chart's
 * series length are all offsets from it. Left alone, every one of those changes
 * daily and no screenshot baseline could survive a night.
 *
 * 2026-08-15T09:41:00+08:00 — the 15th so the month-to-date chart has a real
 * series rather than one point, and 09:41 to agree with the `StatusBar` time
 * the screens draw. Expressed as a UTC instant so it does not depend on the
 * machine's zone; the browser's zone is pinned to Asia/Kuala_Lumpur in
 * playwright.config.ts.
 *
 * DECLARED ABOVE `OVERLAY_STATES` SINCE GATE 60, because three overlay states
 * name the receipt a capture makes, and Decision 7B names it from this clock.
 * A `const` read before its declaration is a TDZ error at module load.
 *
 * `setFixedTime` rather than `clock.install()` ON PURPOSE: install() also fakes
 * timers, which would put React's scheduler on a clock nothing advances.
 */
export const PINNED_NOW = new Date('2026-08-15T01:41:00.000Z')

/**
 * THE OVERLAY STATES, WRITTEN DOWN ONE AT A TIME — FOURTEEN AS OF GATE 51.
 *
 * This heading read "THE FOUR OVERLAY STATES", which was true at Gate 43 — the
 * filter sheet was the fourth — and stale from Gate 44, when the fifth arrived;
 * corrected at Gate 51. The count is re-derived by the command beside `WALK`
 * below, never by reading this line.
 *
 * THE FIRST THREE live on `/finance/holding/fd`, and that is not a convenience:
 * the fixed
 * deposit is the ONLY holding type whose `holdingFields` entry returns
 * `actions: { reminder: true, statement: true }`. `bank`/`joint` return
 * `{ reminder: false, statement: true }` and the remaining five return
 * `NO_ACTIONS`, so the reminder control exists on exactly one route.
 *
 * WHY THESE MODALS AND NOT SOMETHING NEWER. They are ALREADY BUILT (Flow 7 B9),
 * so the axis is proven against something that exists and its correctness does
 * not depend on any future flow existing. The beneficiary of a mechanism and
 * the test case for it are deliberately different things here.
 *
 * CHROME STAYS PRESENT AND OCCLUDED, and on this route family it is thinner
 * than it looks. `chromeFor('/finance/holding/...')` is `nav: 'suppressed',
 * fab: false`, so `.mvp-shell__nav`, `.mvp-shell__fab` and `.mvp-shell__scrim`
 * are NOT RENDERED here — measured, overlay open and closed alike. What WAS
 * present is `.mvp-shell__theme-switch` at z-index 3 (deleted at Gate 87, so
 * today only the next sentence's action bar remains), plus the screen's own
 * bottom action bar. `Blanket` is `position: fixed; inset: 0` at z-index 100
 * with the card at 101, so both are occluded WITHOUT ANYTHING IN THE CHROME
 * MODEL CHANGING: hit-testing the centre of each returns `div.mn-blanket` with
 * the overlay open and the element itself with it closed, at both viewports in
 * both themes.
 */
/**
 * WHAT EXTRACTION RETURNS FOR A PAGE IT COULD NOT READ — every field `null`, no
 * line items. The same shape `receiptCapture.ts`'s `UNREAD` and
 * `ocrExtractReceipt` produce, restated here rather than imported: that module
 * reaches the OCR chunk's `?url` imports, which the e2e project cannot type.
 */
const UNREAD_EXTRACTION = {
  merchant: null,
  capturedAt: null,
  total: null,
  tax: null,
  currency: 'MYR',
  lineItems: [],
}

/**
 * WHAT DECISION 7B NAMES THE ONE CAPTURE A GATE 60 STATE MAKES — derived from
 * the pinned clock through the same helper the behaviour specs use, never
 * written out, so a change to the clock or to 7B moves it with them.
 */
const UNREAD_CAPTURE_NAME = capturedImageName(PINNED_NOW)

/** The delete confirmation's body for `budget-monthly` — Decision 7A's copy. */
const BUDGET_DELETE_BODY =
  "This removes 'Monthly Budget' and its settings. Your transactions aren't affected. This can't be undone."

/** Gate 101 — the new-recipient steps the states share. */
const NR_ACCOUNT_NUMBER_ROW = '.mvp-new-recipient__rows button:text-is("Account Number")'
const NR_DETAILS_SUBTITLE = '.mvp-new-recipient .mn-header-default__subtitle'
const NR_AFFIN: PrepareStep = {
  control: '.mvp-new-recipient__banks button:text-is("Affin Bank")',
  controlName: 'Affin Bank',
  action: 'click',
  settlesOn: NR_DETAILS_SUBTITLE,
  settlesText: 'Enter recipient details',
}
const NR_FILL = (value: string, settlesOn: string, settlesText: string): PrepareStep => ({
  control: '.mvp-new-recipient__form input[name="accountNo"]',
  controlName: 'Account Number',
  action: 'fill',
  value,
  settlesOn,
  settlesText,
})
const NR_PICKER = (key: string, name: string, subtitle: string): PrepareStep => ({
  control: `.mvp-new-recipient__select[data-select="${key}"] .mn-select__input`,
  controlName: name,
  action: 'click',
  settlesOn: NR_DETAILS_SUBTITLE,
  settlesText: subtitle,
})
const NR_NEXT = (message: string): PrepareStep => ({
  control: '.mvp-new-recipient__actions .mn-btn--primary',
  controlName: 'Next',
  action: 'click',
  settlesOn: '.mvp-new-recipient__form .mn-field-message--error',
  settlesText: message,
})

/** Gate 93 — the amount screen's field and button, and the two steps the states share. */
const SEND_AMOUNT = '.mvp-send input[role="combobox"]'
const SEND_PRIMARY = '.mvp-send__body > .mn-btn--primary'
const SEND_FILL: PrepareStep = {
  control: SEND_AMOUNT,
  controlName: 'Transfer Amount',
  action: 'fill',
  value: '2550.00',
  settlesOn: '.mvp-send__balance',
  settlesText: 'Your new balanceRM 25,428.59',
}
const SEND_REVIEW: PrepareStep = {
  control: SEND_PRIMARY,
  controlName: 'Transfer money',
  action: 'click',
  settlesOn: '.mvp-review__amount',
  settlesText: 'RM 2,550.00',
}

/* ── Gate 98 — Flow 5's amount screen, fee sheet, summary and send ──────────
   All on Rachum Greene's Select Token (Flow 4's drawn recipient; Gate 96's
   states use it too). Each opens by choosing a token (the opening control) and
   reaches the amount screen through Select Token's Next. Every expected string
   is DERIVED through the app's own functions, never written out. */
const CRYPTO_START = '/transfer/crypto/crypto-rachum-greene'
const CRYPTO_FIELD = '.mvp-crypto-send input[role="combobox"]'
const CRYPTO_PRIMARY = '.mvp-crypto-send__body > .mn-btn--primary'
/** Figma's drawn amount for Ethereum; RM 1,000.00 elsewhere (every holding covers it). */
const cryptoAmountFor = (id: string) => (id === 'eth' ? '5800.00' : '1000.00')

/** The rows block's text: `TransferAmount` rows, title then "details•amount". */
function cryptoRowsText(id: string, amount: string, summary: boolean): string {
  const h = CRYPTO_HOLDINGS.find((x) => x.id === id)!
  const sen = Math.round(Number(amount) * 100)
  const fee = cryptoFee(id, 'regular')
  const sent = cryptoQuantityForSen(id, sen)
  const after = holdingsAfterCryptoSend(CRYPTO_HOLDINGS, { tokenId: id, quantity: sent, feeQuantity: summary ? fee.quantity : 0 })
  const token = after.find((x) => x.id === id)!
  const q = (n: number) => formatQuantity(n, h.quantityDecimals, h.symbol)
  const total = (cryptoUnits(sent) + cryptoUnits(fee.quantity)) / CRYPTO_UNITS_PER_TOKEN
  return [
    ...(summary
      ? [`Network Fees${q(fee.quantity)}•${formatMyr(fee.fee)}`, `Total${q(total)}•${formatMyr((sen + Math.round(fee.fee * 100)) / 100)}`]
      : []),
    `Your new balance${formatMyr(cryptoWalletTotal(walletHoldings(after, h.walletId)))}`,
    `${h.symbol} balance${q(token.quantity)}•${formatMyr(token.valueMyr)}`,
  ].join('')
}

function cryptoOpen(id: string): Pick<OverlayState, 'control' | 'controlLabel' | 'title' | 'opens' | 'settlesOn'> {
  const h = CRYPTO_HOLDINGS.find((x) => x.id === id)!
  const wallet = CRYPTO_WALLETS.find((w) => w.id === h.walletId)!
  return {
    control: `#token-${id}`,
    // The option's COMPUTED name: Chromium separates the row's four parts with spaces.
    controlLabel: `${h.name} ${wallet.name} ${formatMyr(h.valueMyr)} ${formatQuantity(h.quantity, h.quantityDecimals, h.symbol)}`,
    title: h.name,
    opens: [],
    // Present once at open (the chosen token) AND at capture (the amount screen).
    settlesOn: `#token-${id}[aria-selected="true"], .mvp-crypto-send`,
  }
}
const cryptoNext = (id: string): PrepareStep => ({
  control: '.mvp-token__actions .mn-btn--primary',
  controlName: 'Next',
  action: 'click',
  settlesOn: '.mvp-crypto-send .mn-header-default__title',
  settlesText: `Send ${CRYPTO_HOLDINGS.find((x) => x.id === id)!.name}`,
})
const cryptoFill = (id: string): PrepareStep => ({
  control: CRYPTO_FIELD,
  controlName: 'Transfer Amount',
  action: 'fill',
  value: cryptoAmountFor(id),
  settlesOn: '.mvp-crypto-send__rows',
  settlesText: cryptoRowsText(id, cryptoAmountFor(id), false),
})
const CRYPTO_FEE_OPEN: PrepareStep = {
  control: CRYPTO_PRIMARY,
  controlName: 'Next',
  action: 'click',
  settlesOn: '[role="dialog"] .mvp-fee__options',
  settlesText: [cryptoFee('eth', 'regular'), cryptoFee('eth', 'priority')]
    .map((f) => `${f.label} ${f.wait} ${formatMyr(f.fee)}`)
    .join(''),
}
const CRYPTO_FEE_OK: PrepareStep = {
  control: '.mn-sheet__actions .mn-btn--primary',
  controlName: 'OK',
  action: 'click',
  settlesOn: '.mvp-crypto-send__rows',
  settlesText: cryptoRowsText('eth', cryptoAmountFor('eth'), true),
}

const CRYPTO_SEND_STATES: WalkState[] = [
  // One per token: the field filled, the caption and the two rows (`1266:14397`).
  ...CRYPTO_HOLDINGS.map(
    (h): WalkState => ({
      route: CRYPTO_START,
      tab: null,
      overlay: { id: `amount-${h.id}`, ...cryptoOpen(h.id), prepare: [cryptoNext(h.id), cryptoFill(h.id)] },
    }),
  ),
  // "Next" with nothing typed: the amount's error.
  {
    route: CRYPTO_START,
    tab: null,
    overlay: {
      id: 'amount-invalid',
      ...cryptoOpen('eth'),
      prepare: [
        cryptoNext('eth'),
        {
          control: CRYPTO_PRIMARY,
          controlName: 'Next',
          action: 'click',
          settlesOn: '.mvp-crypto-send .mn-field-message--error',
          settlesText: 'Enter an amount',
        },
      ],
    },
  },
  // The Network Fee sheet over the amount (`1266:14399`).
  {
    route: CRYPTO_START,
    tab: null,
    overlay: {
      id: 'fee',
      ...cryptoOpen('eth'),
      dialogs: ['Network Fee'],
      prepare: [cryptoNext('eth'), cryptoFill('eth'), CRYPTO_FEE_OPEN],
    },
  },
  // OK: the screen grown in place (`1266:14398`, Decision 28A).
  {
    route: CRYPTO_START,
    tab: null,
    overlay: {
      id: 'summary',
      ...cryptoOpen('eth'),
      prepare: [cryptoNext('eth'), cryptoFill('eth'), CRYPTO_FEE_OPEN, CRYPTO_FEE_OK],
    },
  },
  // "Transfer crypto": the success page by replace (undrawn). No `landsOn`: the path carries a random id.
  {
    route: CRYPTO_START,
    tab: null,
    overlay: {
      id: 'sent',
      ...cryptoOpen('eth'),
      prepare: [cryptoNext('eth'), cryptoFill('eth'), CRYPTO_FEE_OPEN, CRYPTO_FEE_OK],
      confirm: {
        control: CRYPTO_PRIMARY,
        controlLabel: 'Transfer crypto',
        settlesOn: '.mvp-transfer-done__hero',
        settlesText: `Transfer successful${formatQuantity(cryptoQuantityForSen('eth', 580000), 4, 'ETH')}to Rachum Greene`,
      },
    },
  },
]

export const OVERLAY_STATES: WalkState[] = [
  // Gate 92 — the Transfer sheet over Home, opened through the bar's Transfer item (18A, R92-1).
  {
    route: '/',
    tab: null,
    overlay: {
      id: 'transfer',
      control: '.mvp-shell__nav .mn-bottom-nav__item:nth-of-type(2)',
      controlLabel: 'Transfer',
      title: 'Transfer',
    },
  },
  // Gate 92 — the picker's search with no match (R92-7). Not a dialog: the
  // `opens: []` branch, with the screen itself as the surface.
  {
    route: '/transfer',
    tab: null,
    overlay: {
      id: 'no-match',
      control: '.mvp-transfer input[aria-label="Search recipients"]',
      controlLabel: 'Search recipients',
      title: 'Search recipients',
      opens: [],
      settlesOn: '.mvp-transfer',
      prepare: [
        {
          control: '.mvp-transfer input[aria-label="Search recipients"]',
          controlName: 'Search recipients',
          action: 'fill',
          value: 'zzz',
          settlesOn: '.mvp-no-results',
          settlesText: 'No recipients matchTry a name, account number or bank.Clear search',
        },
      ],
    },
  },
  // Gate 96 - the Crypto tab's search with no match. Not a dialog: the
  // `opens: []` branch, the screen as the surface, as the Bank tab's above.
  {
    route: '/transfer',
    tab: { id: 'crypto', label: 'Crypto' },
    overlay: {
      id: 'no-match',
      control: '.mvp-transfer input[aria-label="Search recipients"]',
      controlLabel: 'Search recipients',
      title: 'Search recipients',
      opens: [],
      settlesOn: '.mvp-transfer',
      prepare: [
        {
          control: '.mvp-transfer input[aria-label="Search recipients"]',
          controlName: 'Search recipients',
          action: 'fill',
          value: 'zzz',
          settlesOn: '.mvp-no-results',
          settlesText: 'No recipients matchTry a name or wallet address.Clear search',
        },
      ],
    },
  },
  // Gate 96 - Select Token with a token chosen: the DS `MenuItem` selected
  // treatment on the page, which no other state photographs. Rachum Greene,
  // Flow 4's drawn recipient; Ethereum, the frame's drawn token.
  {
    route: '/transfer/crypto/crypto-rachum-greene',
    tab: null,
    overlay: {
      id: 'selected',
      control: '#token-eth',
      // The option's COMPUTED name: Chromium separates the row's four parts with spaces.
      controlLabel: "Ethereum Marge's Wallet RM 25,588.51 1.3786 ETH",
      title: 'Ethereum',
      opens: [],
      settlesOn: '#token-eth[aria-selected="true"]',
    },
  },
  // Gate 96 - Select Token, Next with nothing chosen: the inline message.
  {
    route: '/transfer/crypto/crypto-rachum-greene',
    tab: null,
    overlay: {
      id: 'invalid',
      control: '.mvp-token__actions .mn-btn--primary',
      controlLabel: 'Next',
      title: 'Next',
      opens: [],
      settlesOn: '.mvp-token__message .mn-field-message--error',
    },
  },
  ...CRYPTO_SEND_STATES,
  // ── Gate 93 — the amount screen, the review and the success page ─────────────
  //
  // All five start on Rachum Greene's amount screen, Figma's own drawn recipient
  // (`1266:14392`). The first four open no dialog of their own — the `opens: []`
  // branch, with the screen as the surface — and reach their state through
  // `prepare` steps; the last two open the review sheet that way.
  {
    route: '/transfer/send/recipient-rachum-greene',
    tab: null,
    overlay: {
      // Figma's drawn state: "RM 2550.00" and the balance it leaves.
      id: 'amount',
      control: SEND_AMOUNT,
      controlLabel: 'Transfer Amount',
      title: 'Transfer Amount',
      opens: [],
      settlesOn: '.mvp-send',
      prepare: [SEND_FILL],
    },
  },
  {
    route: '/transfer/send/recipient-rachum-greene',
    tab: null,
    overlay: {
      // `1266:14393`: the From menu open. Not a dialog — the DS menu is a listbox.
      id: 'from',
      control: '.mvp-send__parties .mn-form-field:first-child .mn-select-wallet-account__control',
      controlLabel: 'From Main — 6235474597 • MN',
      title: 'From',
      opens: [],
      settlesOn: '.mn-select-wallet-account__menu',
    },
  },
  {
    route: '/transfer/send/recipient-rachum-greene',
    tab: null,
    overlay: {
      // "Transfer money" with nothing typed: the amount's error, and focus on it.
      id: 'invalid',
      control: SEND_PRIMARY,
      controlLabel: 'Transfer money',
      title: 'Transfer money',
      opens: [],
      settlesOn: '.mvp-send .mn-field-message--error',
    },
  },
  {
    route: '/transfer/send/recipient-rachum-greene',
    tab: null,
    overlay: {
      // The review sheet over the amount screen (R93-5, undrawn).
      id: 'review',
      control: SEND_AMOUNT,
      controlLabel: 'Transfer Amount',
      title: 'Transfer Amount',
      opens: [],
      dialogs: ['Review transfer'],
      settlesOn: '.mvp-send',
      prepare: [SEND_FILL, SEND_REVIEW],
    },
  },
  {
    route: '/transfer/send/recipient-rachum-greene',
    tab: null,
    overlay: {
      // "Transfer now", landing on the success page (R93-6, undrawn). NO `landsOn`:
      // the page's path carries the new row's id, which is random, so it cannot be
      // written down here. The settle text proves the page; `send.spec.ts` asserts
      // the URL's shape.
      id: 'sent',
      control: SEND_AMOUNT,
      controlLabel: 'Transfer Amount',
      title: 'Transfer Amount',
      opens: [],
      settlesOn: '.mvp-send',
      prepare: [SEND_FILL, SEND_REVIEW],
      confirm: {
        control: '.mn-sheet__actions .mn-btn--primary',
        controlLabel: 'Transfer now',
        settlesOn: '.mvp-transfer-done__hero',
        settlesText: 'Transfer successfulRM 2,550.00to Rachum Greene',
      },
    },
  },
  // ── Gate 101 — Flow 6, adding a new bank recipient (`/transfer/new`) ───────
  //
  // ONE ROUTE, THREE STEPS, EACH ITS OWN HISTORY ENTRY (R101-1), so every state
  // below starts on Select Transfer Type and reaches its step through the real
  // controls. None opens a dialog — the `opens: []` branch, with the bank list
  // as the first surface — and each later rung settles on the header's subtitle
  // or the account number's error line, so a step that silently did nothing
  // fails before a baseline is minted.
  // `1266:14386`: Account Number -> Select recipient bank.
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'bank',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient__banks',
    },
  },
  // `1266:14387`: Affin Bank -> Enter recipient details, the account number still empty.
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'details',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [NR_AFFIN],
    },
  },
  // `1266:14387` as drawn: Figma's own number typed. The value is asserted in the spec.
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'filled',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [NR_AFFIN, NR_FILL('6451352078', NR_DETAILS_SUBTITLE, 'Enter recipient details')],
    },
  },
  // Account Type opens its picker view (undrawn; Gate 74-B on a page).
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'account-type',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [NR_AFFIN, NR_PICKER('accountType', 'Account Type', 'Select account type')],
    },
  },
  // Transfer Type opens its picker view (undrawn).
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'transfer-type',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [NR_AFFIN, NR_PICKER('transferType', 'Transfer Type', 'Select transfer type')],
    },
  },
  // Recipient Reference opens its picker view (undrawn).
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'reference',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [NR_AFFIN, NR_PICKER('reference', 'Recipient Reference', 'Select recipient reference')],
    },
  },
  // Next with nothing typed: the row error and focus on the field.
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'invalid',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [NR_AFFIN, NR_NEXT('Enter the account number.')],
    },
  },
  // A number the mock directory does not hold (R100-1).
  {
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'not-found',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      settlesOn: '.mvp-new-recipient',
      prepare: [
        NR_AFFIN,
        NR_FILL('1234567890', NR_DETAILS_SUBTITLE, 'Enter recipient details'),
        NR_NEXT("We couldn't find this account."),
      ],
    },
  },
  {
    route: '/finance/holding/fd',
    tab: null,
    overlay: {
      id: 'reminder',
      control: '.mvp-finance-detail__actions .mn-btn--primary',
      controlLabel: 'Set Maturity Reminder',
      title: 'Set Maturity Reminder',
    },
  },
  {
    route: '/finance/holding/fd',
    tab: null,
    overlay: {
      id: 'statement',
      control: '.mvp-finance-detail__actions .mn-btn--secondary',
      controlLabel: 'Download Statement',
      title: 'Download Statement',
    },
  },
  // THE SUCCESS TOAST — reached THROUGH the reminder modal, not inside it.
  //
  // It opens the SAME control as the 'reminder' state above and then confirms,
  // which is why its id is the thing that distinguishes them rather than its
  // selector. ToastMobile was a real user-facing surface with ZERO baseline
  // coverage: no walk state clicked a modal's footer, so nothing in the suite
  // had ever rendered it.
  //
  // NO PRODUCT CHANGE WAS NEEDED. Both preset modals already call onConfirm and
  // then onClose, so confirming leaves the toast alone on screen with the
  // dialog gone — measured, not assumed: [role="dialog"] count is 0 afterwards.
  //
  // STABLE TO SCREENSHOT, measured in the DS: ToastMobile.css declares no
  // transition, no animation and no @keyframes, and ToastMobile.tsx starts no
  // timer, so the toast neither fades in nor auto-dismisses. There is nothing
  // here to fast-forward and no timer to wait out.
  //
  // '1 week before' is REMINDER_PRESETS[0], which ReminderModal seeds into
  // useState, so confirming without touching the radios is the default path.
  {
    route: '/finance/holding/fd',
    tab: null,
    overlay: {
      id: 'toast',
      control: '.mvp-finance-detail__actions .mn-btn--primary',
      controlLabel: 'Set Maturity Reminder',
      title: 'Set Maturity Reminder',
      confirm: {
        control: '.mn-modal__footer .mn-btn--primary',
        controlLabel: 'Set reminder',
        settlesOn: '.mvp-finance-detail__toast .mn-toast-mobile',
        settlesText: 'Reminder set for 1 week before maturity.',
      },
    },
  },
  // THE TRANSACTIONS FILTER SHEET (Gate 43) — the first overlay state that also
  // carries a TAB, and the first that is not a `Modal`.
  //
  // `gotoState` already sequences route -> tab -> overlay, so this composes with
  // no harness change: `/finance` loads on its default `overview` tab, the
  // Transactions tab is activated through its own control, and only then is the
  // filter button clicked. Nothing here needed a new mechanism, which is the
  // argument for having enumerated overlays instead of crossing them.
  //
  // THE CONTROL IS THE ONE GATE 41 LEFT IN PLACE. `.mvp-transactions__filter-btn`
  // kept its hit target and its `aria-label` through the whole gate precisely so
  // this state could open the sheet the way a user does, rather than by setting
  // `isFilterOpen` — the same discipline that makes `gotoRoute` click the theme
  // toggle instead of writing `data-theme`.
  //
  // THE CONTROL LABEL AND THE DIALOG TITLE ARE BOTH "Filter transactions" AND
  // THAT IS NOT A COPY-PASTE. The button's accessible name is the Gate 41
  // `ariaLabel`; the dialog's is the `Sheet` title Figma prints in the header.
  // They coincide, and the assertion still distinguishes them — one is checked
  // before the click and one after.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'filter',
      control: '.mvp-transactions__filter-btn',
      controlLabel: 'Filter transactions',
      title: 'Filter transactions',
    },
  },
  {
    /*
      THE MERCHANT PICKER'S OWN STATE — added at Gate 74-B.

      Until this gate the picker view had NO coverage of any kind: no walk
      state photographed it and no spec drove it, so the panel-in-a-panel
      defect UI-1 names was invisible to the suite in both directions. This
      gate replaces that panel with a DS `OptionList`, so the fix is put
      under the visual net in the same change that makes it.

      IT IS A SECOND STATE ON THE SAME CONTROL, not a variant of `filter`:
      the two views differ in what is RENDERED, and only a prepare step can
      reach the second, which is exactly what `prepare` is for.
    */
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'merchant',
      control: '.mvp-transactions__filter-btn',
      controlLabel: 'Filter transactions',
      title: 'Filter transactions',
      /* The sheet retitles itself, so the dialog at capture is the picker. */
      dialogs: ['Select merchant'],
      prepare: [
        {
          control: '.mvp-txn-filter .mn-select__input',
          controlName: 'Transaction Merchant',
          action: 'click',
          settlesOn: '.mn-option-list [role="option"]:has-text("All merchants")',
          settlesText: 'All merchants',
        },
        {
          control: '.mn-option-list [role="option"]:has-text("Aeon Big")',
          controlName: 'Aeon Big',
          action: 'click',
          settlesOn: '.mn-option-list [role="option"][aria-selected="true"]',
          settlesText: 'Aeon Big',
        },
        {
          control: '.mn-option-list [role="option"]:has-text("IKEA")',
          controlName: 'IKEA',
          action: 'click',
          /*
            TWO ROWS SELECTED AT ONCE is the assertion that matters here: it
            is what proves the facet is genuinely multi-select, and therefore
            that the listbox must announce `aria-multiselectable` (G22).
          */
          settlesOn: '.mn-option-list [role="option"][aria-selected="true"]:has-text("IKEA")',
          settlesText: 'IKEA',
        },
      ],
    },
  },
  // THE FILTERED LEDGER (Gate 44) — the only state in the walk where the
  // applied-chip row renders at all.
  //
  // WHY IT HAD TO BE ADDED. Until Gate 44 the Transactions tab OPENED at
  // `TRANSACTION_FILTER_APPLIED`, so `/finance [tab:transactions]` was itself a
  // filtered ledger and the chip row was covered for free. Gate 44 reversed
  // that default to `TRANSACTION_FILTER_ALL` — correctly — and in doing so took
  // the ONLY filtered render, and under the new chip model the ONLY non-empty
  // chip row, out of the visual net in the same stroke. A screen that renders
  // no chips anywhere in the suite is a screen where `filterChips`, the
  // dismiss affordance and the whole `FilterChip` row could break silently.
  //
  // IT LANDS EXACTLY ON `TRANSACTION_FILTER_APPLIED`, WHICH IS THE POINT
  // rather than a coincidence: this walks the sheet to that constant — Type
  // Card Payment, RM 0-500 — over the 254-row ledger (53 rows until Gate 82),
  // and the prepare steps'
  // own assertions prove it arrived.
  //
  // IT WAS FIGMA'S OWN FOUR CHIPS UNTIL GATE 53, AND THE DATE FACET IS WHAT
  // CHANGED. The drawn filter is Payee All, Type All, THIS MONTH, RM 0-500.
  // Gate 53 added two rows dated 2026-09-12, which moved `ledgerNow()` — the
  // newest `occurredAt` — forward a year, so "This Month" came to mean
  // September 2026 and matched exactly those two rows. Measured: this state
  // would have photographed 2 ROWS OUT OF 25. The filter was not broken; it was
  // correct and useless, which is worse for a state whose whole job is to
  // demonstrate filtering. The full derivation, including every candidate that
  // was measured and rejected, is on `TRANSACTION_FILTER_APPLIED` itself.
  //
  // THE COUNTS ARE A LADDER AND EACH RUNG IS ASSERTED: 254 rows at open, 217
  // after Type = Card Payment (the 35 Fund Transfers and 2 Crypto Transfers drop
  // out), 213 after the RM 500 cap (`txn-ikea-0815` at -2647.67,
  // `txn-ikea-251129` at -1249.30, `txn-ikea-0908` at -830.83 and
  // `txn-aeon-260430` at -501.35 drop out). A step that silently failed would
  // land on the wrong rung and fail there rather than minting a baseline of a
  // filter nobody asked for.
  //
  // THE LADDER READ 53 -> 16 -> 14 UNTIL GATE 82 (Gate 77's figures; the type
  // and cap rungs since Gate 53), 23 -> 18 -> 16 UNTIL GATE 53, AND 23 -> 18 -> 15 BEFORE
  // GATE 48. THESE NUMBERS ARE DERIVED, NOT DECORATIVE — re-derive them against
  // `filterTransactions` rather than editing them to make a run go green.
  //
  // IT IS ALSO THE ONLY PLACE THE SUITE OPERATES THE TYPE FACET. Before Gate 53
  // the ladder drove the date and amount controls only, so no walk state had
  // ever selected a transaction type.
  //
  // IT CONFIRMS, SO NO DIALOG IS OPEN AT CAPTURE — the same shape as the toast
  // state above, and `assertOverlayMatchesState` already expects an empty
  // dialog list whenever `confirm` is present. The surface being captured is
  // the ledger behind the sheet, not the sheet.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'applied',
      control: '.mvp-transactions__filter-btn',
      controlLabel: 'Filter transactions',
      title: 'Filter transactions',
      prepare: [
        {
          // `:has-text()` and NOT `:text-is()`. Measured: `ToggleChip` renders
          // its label in a child <span>, and `:text-is` matches an element's
          // own immediate text, so it returns ZERO here. `:has-text` matches
          // the ancestor and returns exactly one.
          //
          // SCOPED TO `.mn-toggle-chip`, WHICH IS LOAD-BEARING HERE IN A WAY IT
          // WAS NOT FOR "This Month". "Card Payment" is also the METHOD CAPTION
          // on sixteen ledger rows behind the sheet, so an unscoped text lookup
          // would be ambiguous many times over. The class restricts it to the
          // Transaction Type chip row — measured count 1.
          control: '.mn-toggle-chip:has-text("Card Payment")',
          controlName: 'Card Payment',
          action: 'click',
          settlesOn: '.mn-sheet__actions .mn-btn',
          settlesText: 'Apply Filter · 217 results', // Gate 82: 16 -> 217
        },
        {
          // THE INPUT, NOT THE THUMB. `RangeSlider` puts the SAME
          // `aria-label="Maximum amount"` on both its role="slider" thumb and
          // its text Field, so a name-based lookup is ambiguous by two. The
          // `input` tag qualifier resolves it — measured count 1.
          control: 'input[aria-label="Maximum amount"]',
          controlName: 'Maximum amount',
          action: 'fill',
          value: '500',
          settlesOn: '.mn-sheet__actions .mn-btn',
          settlesText: 'Apply Filter · 213 results', // Gate 82: 14 -> 213
        },
      ],
      confirm: {
        control: '.mn-sheet__actions .mn-btn',
        controlLabel: 'Apply Filter · 213 results',
        // THE CHIP ROW IS THE SETTLE TARGET, DELIBERATELY. The ledger's row
        // count is not directly assertable as text, but the chip row is — and
        // it is also the thing this state exists to cover. Two chips and only
        // two: the DATE and payee facets are at their defaults and Gate 44
        // suppresses them, so this text is simultaneously the proof that the
        // filter applied AND that the suppression rule fired.
        //
        // WHICH TWO FACETS ARE DEFAULTED SWAPPED AT GATE 53 — it was the type
        // and payee facets that were suppressed here, and it is now the date
        // and payee. The arity is unchanged at two, which is what keeps this
        // assertion exercising the multi-chip row rather than a single chip.
        settlesOn: '.mvp-transactions__chips',
        settlesText: 'Card PaymentRM 0 - 500',
      },
    },
  },

  // ── THE LEDGER FILTERED TO NOTHING (Gate 80-C) ────────────────────────────
  //
  // THE SIBLING `applied` STATE MATCHES 14 ROWS, SO IT CANNOT COVER THIS. Until
  // this gate a filter that excluded every row rendered an empty `<ul>` and
  // nothing else, on BOTH filtered lists — and only the Receipts side was
  // photographed, by `[tab:receipts] [overlay:applied]`, which happens to match
  // zero. So the ledger’s half of the no-results state was outside the visual
  // net entirely. This is the state that closes that.
  //
  // REACHED THROUGH THE FACETS ALONE, WITH NO SEARCH TERM. Measured over the
  // 254-row seed (re-measured at Gate 82; 53 rows before it): five date×type
  // pairs return zero, and this is the shortest of
  // them — two taps, no typing, so nothing about the ladder depends on the
  // search box being exercised.
  //
  // EVERY RUNG CHANGES THE APPLY TEXT, which is what stops a step that silently
  // did nothing from minting a baseline of a filter nobody asked for:
  // 254 → 9 → No results (53 → 2 until Gate 82).
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'empty',
      control: '.mvp-transactions__filter-btn',
      controlLabel: 'Filter transactions',
      title: 'Filter transactions',
      prepare: [
        {
          control: '.mn-toggle-chip:has-text("This Month")',
          controlName: 'This Month',
          action: 'click',
          settlesOn: '.mn-sheet__actions .mn-btn',
          settlesText: 'Apply Filter · 9 results', // Gate 82: 2 -> 9
        },
        {
          // SCOPED TO `.mn-toggle-chip`, AND HERE THAT IS MANDATORY RATHER THAN
          // TIDY: "Fund Transfer" is also the METHOD CAPTION on 35 of the 254
          // ledger rows behind the sheet (53 until Gate 82), so an unscoped text lookup would be
          // ambiguous 36 times over. Same reading the sibling state records for
          // "Card Payment", which collides 16 times.
          //
          // `:has-text` AND NOT `:text-is` — `ToggleChip` renders its label in a
          // child <span>, so `:text-is` returns ZERO (Gate 44).
          control: '.mn-toggle-chip:has-text("Fund Transfer")',
          controlName: 'Fund Transfer',
          action: 'click',
          settlesOn: '.mn-sheet__actions .mn-btn',
          settlesText: 'Apply Filter · No results',
        },
      ],
      confirm: {
        control: '.mn-sheet__actions .mn-btn',
        controlLabel: 'Apply Filter · No results',
        // THE BLOCK ITSELF, AND ITS WHOLE TEXT. This state exists to photograph
        // the no-results render, so the settle is that render rather than the
        // chip row the sibling state uses — and asserting the concatenation
        // means a missing title, description or action fails here rather than
        // silently minting a baseline of a half-built block.
        //
        // THE CHIP ROW IS ASSERTED IN `no-results.spec.ts` INSTEAD, because what
        // matters about it here is that it SURVIVES — a settle on the block
        // cannot say anything about a sibling element.
        settlesOn: '.mvp-no-results',
        settlesText:
          'No transactions matchTry a wider date range or amount, or dismiss a filter above.Show all transactions',
      },
    },
  },
  // ─────────────────────────────────────────────────────────────── Gate 49 ──
  // THE TRANSACTION DETAIL SHEET, IN BOTH ITS STATES.
  //
  // TWO ENTRIES AND NOT ONE, because the two states differ in DATA, not in
  // interaction: the sheet renders its receipt block when a receipt is linked to
  // the row that opened it and its prompt block when none is. There is no
  // control that toggles between them, so the only way to reach both is to open
  // the sheet from two different rows — which is exactly what an enumerated
  // overlay list is for, and is the same argument that made overlay an
  // enumeration rather than an axis in the first place.
  //
  // THE CONTROL IS THE LEDGER ROW ITSELF. `ListItem` renders a real `<button>`
  // when it is given `onClick` (`ListItem.tsx:113`), so this opens the sheet the
  // way a user does rather than by setting `detailId` — the discipline that makes
  // `gotoRoute` reach dark through the app's own stored preference (a click on
  // the shell's theme toggle until Gate 87) instead of writing `data-theme`.
  //
  // THE ROWS ARE SELECTED BY THEIR AMOUNT, NOT BY `nth-child`. All 23 amounts in
  // the ledger are distinct (checked), so `:has-text("RM 250.75")` names exactly
  // one row and goes on naming it if the sort order or the row count changes. An
  // index would silently open a different row the day a transaction is added
  // above it; this fails on the accessible-name assertion instead.
  //
  // `controlLabel` IS THE ROW'S WHOLE ANNOUNCED NAME, and it is long because that
  // is genuinely what a screen reader reads out — `ListItem` exposes no
  // `ariaLabel`, so the name is computed from the four text nodes it renders.
  // Asserting it in full is a stronger check than asserting a slug would be: it
  // proves the right row opened AND that the row still prints what it printed
  // when the baseline was minted. Both strings were MEASURED off the live DOM,
  // not assembled from the formatters.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'detail',
      // `txn-aeon-0915` — Aeon Big, -250.75, 15 Sept. NO RECEIPT, and its
      // absence is derived: `receipts.ts` holds no record pointing at this id,
      // so `transactionHasReceipt` answers false and the sheet draws its prompt
      // block. It also SHARES A MERCHANT with `txn-aeon-0904` below, which is
      // what makes the two baselines a controlled pair — they differ by the
      // receipt and by nothing else, not even the merchant mark.
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
    },
  },
  // ─────────────────────────────────────────────────────────────── Gate 89 ──
  // THE CATEGORY PICKER, AND THE SHEET AFTER A RECATEGORISATION. Both open the
  // `detail` row above (`txn-aeon-0915`, Groceries) and reach their surface by
  // the user's real path, every rung asserted.
  //
  // `category` — ONE STACK THAT RENAMES. The sheet's title follows its view, so
  // the dialog opens as "Transaction details" and is named "Select category" at
  // capture: the Gate 50-A `opens` / `dialogs` split, as `view-picker` uses it.
  // The settle is the listbox's whole text, so a missing or reordered category
  // fails before a baseline is minted.
  //
  // `recategorised` — THE WRITE, THEN THE DETAIL VIEW. Dining & Leisure is the
  // demo pick because it moves both kinds of budget figure (Entertainment's
  // totals, Monthly's legend order); the three store states below photograph
  // those. The settle is the Category control reading the new value.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'category',
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
      dialogs: ['Select category'],
      prepare: [
        {
          control: '.mvp-txn-detail__row-action',
          controlName: 'Change category, Groceries',
          action: 'click',
          settlesOn: '.mn-option-list[role="listbox"]',
          settlesText: TRANSACTION_CATEGORIES.map((c) => c.label).join(''),
        },
      ],
    },
  },
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'recategorised',
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
      prepare: [
        {
          control: '.mvp-txn-detail__row-action',
          controlName: 'Change category, Groceries',
          action: 'click',
          settlesOn: '.mn-option-list[role="listbox"]',
          settlesText: TRANSACTION_CATEGORIES.map((c) => c.label).join(''),
        },
        {
          control: '.mn-option-list [role="option"]:has-text("Dining & Leisure")',
          controlName: 'Dining & Leisure',
          action: 'click',
          settlesOn: '.mn-option-list[aria-label="Apply to"]',
          settlesText: 'Only this transactionAll from this merchant',
        },
        // Gate 94: a pick now asks "Which transactions?"; Gate 89's one-row write.
        {
          control: '.mn-option-list[aria-label="Apply to"] [role="option"]:has-text("Only this transaction")',
          controlName: 'Only this transaction',
          action: 'click',
          settlesOn: '.mvp-txn-detail__row-action',
          settlesText: 'Dining & Leisure',
        },
      ],
    },
  },
  // Gate 94 — "Which transactions?", the undrawn choice step, with its live preview.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'category-scope',
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
      dialogs: ['Which transactions?'],
      prepare: [
        {
          control: '.mvp-txn-detail__row-action',
          controlName: 'Change category, Groceries',
          action: 'click',
          settlesOn: '.mn-option-list[role="listbox"]',
          settlesText: TRANSACTION_CATEGORIES.map((c) => c.label).join(''),
        },
        {
          control: '.mn-option-list [role="option"]:has-text("Dining & Leisure")',
          controlName: 'Dining & Leisure',
          action: 'click',
          settlesOn: '.mvp-txn-detail__scope-note',
          settlesText:
            'All from this merchant changes 28 transactions from Aeon Big to Dining & Leisure, and future ones too.',
        },
      ],
    },
  },
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'detail-linked',
      // `txn-aeon-0904` — Aeon Big, -429.19, 4 Sept, linked to
      // `receipt-aeonbig01`. Eight line items, so this is also the state that
      // proves the panel caps at the viewport and its content scrolls: Figma
      // draws this frame 966 tall and no phone is.
      //
      // IT IS ALSO THE WORST OF THE SIX RECEIPTS WHOSE PRINTED SUBTOTAL DOES NOT
      // EQUAL ITS OWN LINE ITEMS — 204.80 derived against a printed 404.90 — so
      // this baseline records a Subtotal + Sales Tax that visibly misses the
      // Total by RM 200.10. That is the artwork defect made visible, not a
      // rendering bug; see `TransactionDetailSheet.tsx` and `receipts.ts`.
      control: '.mvp-transactions__list > li:has-text("RM 429.19") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 429.19 04 Sept, 13:45',
      title: 'Transaction details',
    },
  },
  // ─────────────────────────────────────────────────────────────── Gate 79 ──
  // THE TRANSFER SUMMARY — the third body the detail sheet can render, and the
  // first walk state in this suite to open the sheet on anything but a purchase.
  //
  // BEFORE THIS GATE EVERY DETAIL STATE OPENED AN AEON BIG PURCHASE. All six —
  // `detail`, `detail-linked`, `detail-unread`, `add-source`, `add-library`,
  // `add-library-filled` — carry a `controlLabel` reading "Card Payment", so the
  // transfer and income bodies had no coverage of any kind and the `MODEL-2`
  // defect (a savings transfer being offered a receipt) was invisible to the
  // visual net. This state puts the fix under the net in the same change.
  //
  // `txn-bali-c16` — Bali Trip, -250.00, 15 Aug 2026 09:00, `automatic`. IT IS
  // THE RICHEST ROW AVAILABLE and that is why it was chosen: a goal contribution
  // is the only disposition that renders ALL SEVEN elements — From, To, Date,
  // Type, Reference, the budgets note AND the progress line. Every other transfer
  // omits two of them.
  //
  // ITS FIGURES ARE THE PROMPT'S OWN EXAMPLE, AND NOT BY COINCIDENCE: it is the
  // NEWEST Bali contribution, so `goalSavedAfter` subtracts nothing and the line
  // reads the stored total — "Bali Trip: RM 5,040.00 of RM 9,000.00 after this".
  // That makes this baseline the one place the backwards walk is pinned at its
  // boundary condition (zero later rows) rather than mid-series.
  //
  // THE ROW IS SELECTED BY ITS TIMESTAMP, NOT BY ITS AMOUNT, and that is a
  // DEPARTURE from the two states above — forced, not stylistic. Gate 49 could
  // select by amount because all 23 ledger magnitudes were then distinct; Gate 77
  // relocated 28 contributions into the ledger and TWELVE of them are -250.00, so
  // `:has-text("RM 250.00")` names twelve rows and would fail Playwright's strict
  // mode. `occurredAt` is distinct across all 254 rows (re-measured at Gate 82;
  // 53 before it), and only three render "15 Aug" at all — this one at 09:00,
  // `txn-giant-260815` at 14:13 (Gate 82) and `txn-ikea-0815` at 16:40.
  //
  // ONE STATE AND NOT TWO, AND THE SECOND ONE IS DELIBERATELY DECLINED. A
  // non-goal transfer (`txn-granddaughter-0911`) differs from this only by TWO
  // ABSENT ROWS, which is the same component with less in it rather than a new
  // rendered surface — and an absence is asserted more precisely by
  // `toHaveCount(0)` than photographed. `transaction-disposition.spec.ts` covers
  // both omissions in both themes. The Gate alpha cost of the alternative is 4
  // baseline files and 8 tests for two fewer rows.
  //
  // ⚠ INCOME GETS NO WALK STATE BECAUSE THE SEED CONTAINS NO INCOME ROW. All
  // three credits are `kind: 'transfer'` (Gate 75 Decision 1 = A), so the
  // transfer branch claims them and the income branch is unreachable from data —
  // measured, 20 / 33 / 0. It is covered in Node over a synthetic row and its
  // render is UNPHOTOGRAPHED; that is stated in `CLAUDE.md` rather than papered
  // over, and the seed-quality gate is where a real income row would come from.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'detail-transfer',
      control: '.mvp-transactions__list > li:has-text("15 Aug, 09:00") .mn-list-item',
      controlLabel: 'Bali Trip Fund Transfer -RM 250.00 15 Aug, 09:00',
      title: 'Transaction details',
    },
  },
  // ─────────────────────────────────────────────────────────────── Gate 82 ──
  // THE INCOME BRANCH, PHOTOGRAPHED FOR THE FIRST TIME. Until Gate 82 every
  // seeded credit was a transfer, so the detail sheet's income body had no walk
  // state. `txn-ikea-refund-260117` is a partial IKEA refund: `kind: 'payment'`
  // with a positive amount, which `transactionDisposition` classifies as income.
  // Selected by its signed amount — '+RM 129.00' names exactly one row.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'detail-income',
      control: '.mvp-transactions__list > li:has-text("+RM 129.00") .mn-list-item',
      controlLabel: 'IKEA Card Payment +RM 129.00 17 Jan, 11:05',
      title: 'Transaction details',
    },
  },

  // ─────────────────────────────────────────────────────────────── Gate 50 ──
  // THE CAPTURE SURFACES. Four states, and they are NOT four frames: Figma draws
  // three (the source picker, the bulk modal, and a camera screen that is
  // RETIRED — see `ReceiptFileInput` for why), and the fourth here is the
  // processing moment, which the mockup draws no frame for at all.
  //
  // ── 1 · THE SOURCE PICKER, THE FIRST TWO-STACK STATE IN THIS SUITE ─────────
  //
  // THIS IS THE STATE THE GATE 50-A FIELDS WERE BUILT FOR, and it uses them in
  // exactly the shape that gate predicted: the second stack is opened by a
  // PREPARE step, so one dialog is open at the settle and two at capture, and
  // one field could not have been true at both moments.
  //
  //   opens    ['Transaction details']                      — after the row click
  //   dialogs  ['Transaction details', 'Add a receipt']      — at capture
  //
  // IN DOM ORDER, which is not an arbitrary convention here: both surfaces
  // portal to `document.body`, so the picker — mounted second — is appended
  // second and paints on top. The list therefore reads bottom-of-stack first.
  //
  // NO COUNT WAS RELAXED TO ADMIT IT. `>= 1` would have accepted this state and
  // would equally have accepted one intended stack plus a leak; naming both
  // keeps the invariant exact at arity two.
  //
  // IT OPENS THE SAME ROW AS `detail`, DELIBERATELY. Figma's frame
  // `I1266:14281;1033:10844` draws the picker over the UNLINKED detail sheet —
  // Aeon Big, -RM 250.75, the "Add a receipt to track what you bought" prompt —
  // so this is that exact state with one more surface on top, and the two
  // baselines differ by the picker and by nothing else.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'add-source',
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
      opens: ['Transaction details'],
      dialogs: ['Transaction details', 'Add a receipt'],
      prepare: [
        {
          // THE PROMPT BLOCK'S OWN BUTTON, SCOPED. `.mn-btn` alone matches the
          // sheet's close button and more besides; scoping to the prompt block
          // resolves it to one.
          control: '.mvp-txn-detail__prompt .mn-btn',
          controlName: 'Add Receipt',
          action: 'click',
          // THE PANEL, NOT THE LAYER. `.mvp-source-picker` is the fixed layer
          // and would be present even if the panel failed to render; the panel
          // is the thing this step exists to bring on screen.
          settlesOn: '.mvp-source-picker__panel',
          // FOUR ROWS, CONCATENATED — simultaneously the proof that the picker
          // opened, that it drew all THREE sources, and that Cancel is present as
          // the separated fourth. A picker missing a row fails here.
          //
          // ⚠️ IT READ `Photo GalleryCameraCancel` UNTIL GATE 52, and that gate
          // correctly turned it red by adding "Receipt library" to the group. It
          // was UPDATED rather than loosened to a contains-match: the whole value
          // of asserting the concatenation is that a row appearing or vanishing
          // cannot slip through, which a `toContainText` would let it do.
          settlesText: 'Photo GalleryCameraReceipt libraryCancel',
        },
      ],
    },
  },

  // ── 1a · THE RECEIPT LIBRARY, BOTH OF ITS STATES (Gate 52) ───────────────
  //
  // "Receipt library" is the picker’s third row, and choosing it SWAPS THIS
  // PANEL rather than stacking a second overlay — so `dialogs` is unchanged
  // from `add-source` at two entries, and the view is reached by one more
  // prepare step rather than by a second `opens`.
  //
  // TWO STATES, BECAUSE THE TWO DIFFER IN DATA AND NOT IN CONTROLS. There is
  // no affordance that turns the empty list into a populated one; what
  // separates them is whether any receipt is unlinked, which is the same
  // argument that made `detail` and `detail-linked` two states rather than one.
  //
  // THE EMPTY ONE IS THE DEFAULT, WHICH IS WHY IT EARNS A BASELINE AT ALL.
  // All ten seeded receipts ship linked, so a user opening this row today sees
  // the empty copy — it is the ordinary first experience of the feature, not an
  // edge case.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'add-library',
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
      opens: ['Transaction details'],
      dialogs: ['Transaction details', 'Add a receipt'],
      prepare: [
        {
          control: '.mvp-txn-detail__prompt .mn-btn',
          controlName: 'Add Receipt',
          action: 'click',
          settlesOn: '.mvp-source-picker__panel',
          settlesText: 'Photo GalleryCameraReceipt libraryCancel',
        },
        {
          // `:has-text` AND NOT `:text-is` — the same reading Gate 44 recorded
          // for the date chip. The row’s text is its own here, so both would
          // match, and `:has-text` is what the other steps in this file use.
          control: '.mvp-source-picker__row:has-text("Receipt library")',
          controlName: 'Receipt library',
          action: 'click',
          // THE EMPTY PARAGRAPH ITSELF, NOT THE PANEL. Settling on the panel
          // would also pass while the list was still the three choice rows;
          // this element exists only in the library view, and only when the
          // library holds nothing.
          settlesOn: '.mvp-source-picker__empty',
          settlesText:
            'Every receipt in your library is already linked to a transaction.',
        },
      ],
    },
  },

  // THE POPULATED ONE IS REACHED BY UNLINKING FIRST, and that is the only way
  // to reach it: no seeded receipt ships unlinked, so the fixture cannot supply
  // one. The chain is three real clicks on two surfaces the suite already
  // drives — unlink in the detail sheet, which flips it to its prompt state in
  // place (Gate 49), then the prompt’s own button, then the new row.
  //
  // IT OPENS THE LINKED ROW, so the receipt it frees is `receipt-aeonbig01` —
  // the same record `detail-linked` and `unlink.spec.ts` already exercise, and
  // the one whose card prints `IMG_4806.jpg`.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'add-library-filled',
      control: '.mvp-transactions__list > li:has-text("RM 429.19") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 429.19 04 Sept, 13:45',
      title: 'Transaction details',
      opens: ['Transaction details'],
      dialogs: ['Transaction details', 'Add a receipt'],
      prepare: [
        {
          // SCOPED TO THE RECEIPT BLOCK’S OWN ACTION ROW. `.mn-btn` alone
          // matches the sheet’s close button and more besides.
          control:
            '.mvp-txn-detail__receipt-actions .mn-btn:has-text("Unlink receipt")',
          controlName: 'Unlink receipt',
          action: 'click',
          // THE SHEET FLIPPING TO ITS PROMPT STATE IS THE PROOF THE UNLINK TOOK.
          // That block renders only when the transaction has no receipt.
          settlesOn: '.mvp-txn-detail__prompt',
          settlesText:
            'Add a receipt to track what you boughtThis helps Monarch find savings on things you buy often.Add Receipt',
        },
        {
          control: '.mvp-txn-detail__prompt .mn-btn',
          controlName: 'Add Receipt',
          action: 'click',
          settlesOn: '.mvp-source-picker__panel',
          settlesText: 'Photo GalleryCameraReceipt libraryCancel',
        },
        {
          control: '.mvp-source-picker__row:has-text("Receipt library")',
          controlName: 'Receipt library',
          action: 'click',
          // THE LIST, AND ITS ONE CARD’S WHOLE TEXT. This is simultaneously
          // the proof that the view swapped, that the unlinked receipt reached
          // it, and that exactly one did — a second card would change the text.
          settlesOn: '.mvp-source-picker__library',
          // Gate 90, Decision 15A: the card's date is the printed day with its
          // year and no time.
          settlesText: 'IMG_4806.jpg04 Sept 2025',
        },
      ],
    },
  },
  // ─────────────────────────────────────────────────────────────── Gate 80-B ──
  // THE RECEIPTS FILTER SHEET, IN BOTH ITS STATES.
  //
  // UNTIL THIS GATE THE RECEIPTS FILTER HAD NO COVERAGE OF ANY KIND, because it
  // did not exist: the trailing button in the search field carried an
  // `aria-label` and no `onClick` at all, and the two chips beneath it were a
  // string literal nothing read. Both halves are now real and both are walked.
  //
  // THE IDS MIRROR THE LEDGER'S — `filter` and `applied` — and they do not
  // collide, because a baseline name is `finance-receipts-<id>` against the
  // ledger's `finance-transactions-<id>`, and `routes.spec.ts` keys uniqueness on
  // `route#tab#overlay`. Naming them anything else would hide the parity this
  // gate exists to establish.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'filter',
      control: '.mvp-receipts__filter-btn',
      controlLabel: 'Filter receipts',
      title: 'Filter receipts',
    },
  },
  {
    /*
      THE APPLIED FILTER — THE SUITE'S ONLY PHOTOGRAPH OF A RECEIPTS CHIP ROW.

      Removing the two decorative chips took the only render of
      `.mvp-receipts__chips` WITH CONTENT out of the visual net in one stroke:
      at rest the derived row is empty and `:empty { display: none }` removes it.
      That is exactly the hole Gate 44 opened on the ledger and closed with its
      own `[overlay:applied]`, so this state is that closure for this screen.

      IT CAPTURES THE LIST, NOT THE SHEET. `confirm` is declared, so no dialog is
      open at capture — the same shape the ledger's `applied` state and the
      `toast` state both have.

      EVERY RUNG IS ASSERTED, which is what stops a step that silently did
      nothing from minting a baseline of a filter nobody asked for. The counts
      are DERIVED from `filterReceipts` over the ten seeded receipts and were
      measured before this state was written — re-derive them against that
      function rather than editing them to make a run go green:

        at open                 Apply Filter · 10 results   nothing filtered
        + This Month            Apply Filter · 8 results    the two August
                                                            receipts drop out
        + Unlinked              Apply Filter · No results   all ten are linked

      THE ZERO IS DELIBERATE AND IS THE REASON THIS PAIR WAS CHOSEN. It is the
      only filter over this seed that puts TWO chips in the row, and the row is
      what the state covers; a one-chip row would exercise neither the gap nor
      the ordering. The empty list underneath is honest — the button says
      "No results" before it is pressed — and the chip row is the settle target
      precisely because it, not the list, is the thing under test.

      SCOPED TO `.mn-toggle-chip`, AND `:has-text` RATHER THAN `:text-is`.
      `ToggleChip` renders its label in a child <span>, so `:text-is` matches an
      element's own immediate text and returns ZERO (Gate 44's measurement). The
      class scoping keeps each lookup to the sheet's chip rows rather than the
      screen behind them.
    */
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'applied',
      control: '.mvp-receipts__filter-btn',
      controlLabel: 'Filter receipts',
      title: 'Filter receipts',
      prepare: [
        {
          control: '.mn-toggle-chip:has-text("This Month")',
          controlName: 'This Month',
          action: 'click',
          settlesOn: '.mn-sheet__actions .mn-btn',
          settlesText: 'Apply Filter · 8 results',
        },
        {
          control: '.mn-toggle-chip:has-text("Unlinked")',
          controlName: 'Unlinked',
          action: 'click',
          settlesOn: '.mn-sheet__actions .mn-btn',
          settlesText: 'Apply Filter · No results',
        },
      ],
      confirm: {
        control: '.mn-sheet__actions .mn-btn',
        controlLabel: 'Apply Filter · No results',
        // THE CHIP ROW, FOR THE LEDGER'S REASON: the card count is not directly
        // assertable as text, the row is — and the row is what this state exists
        // to cover. Two chips and only two, in facet order (date then link),
        // which is simultaneously the proof that the filter applied AND that the
        // default-suppression rule fired on neither.
        settlesOn: '.mvp-receipts__chips',
        settlesText: 'This MonthUnlinked',
      },
    },
  },
  // ── 2 · THE BULK MODAL, EMPTY ─────────────────────────────────────────────
  //
  // A DIFFERENT ENTRY PATH FROM THE PICKER'S, and that is the whole reason it is
  // a separate state rather than another prepare step: this surface is reached
  // from the RECEIPTS tab's "Add new receipt", with no transaction in view —
  // which is also what makes its captures land UNLINKED.
  //
  // ONE CONTROL, SO NO `:first-of-type`. Until Gate 51 the add affordance was a
  // "+ Add Receipts" link repeated per month heading, and this selector read
  // `.mvp-receipts__month:first-of-type .mn-link` to resolve the two copies to
  // one. Gate 51 replaced them with a single screen-level button (Teku's
  // redesign of `1266:14283`), so `.mvp-receipts__add .mn-btn` matches exactly
  // one by construction. All three add states changed the same two lines.
  //
  // NO `opens` AND NO `dialogs`. One stack, so the defaults derive `[title]` for
  // both — nothing was restated to widen anything.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'add',
      control: '.mvp-receipts__add .mn-btn',
      controlLabel: 'Add new receipt',
      title: 'Add receipts',
    },
  },
  // ── 3 · THE BULK MODAL, POPULATED ─────────────────────────────────────────
  //
  // THE SAME OVERLAY, TRANSFORMED IN PLACE — one modal, one scrim, one dismiss
  // gesture, which is Teku's settled shape. So this declares the SAME `title`
  // and the same single dialog as the state above; what differs is that a file
  // has been staged, and the dialog's accessible name does not change when its
  // content does. That is the correct behaviour and it is why the two states are
  // told apart by their prepare steps rather than by their dialog list.
  //
  // THE FIXTURE IS COMMITTED, AND IT IS OUTSIDE `public/`. `e2e/fixtures/` is
  // test input; putting it under `public/` would ship a test asset to users.
  // It is a byte-identical copy of `receipt_ikea02.jpg` (sha256 0da24891…) —
  // not a re-export and not a resize, so it inherits that image's provenance
  // while being decoupled from any future product decision about the seeded set.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'add-grid',
      control: '.mvp-receipts__add .mn-btn',
      controlLabel: 'Add new receipt',
      title: 'Add receipts',
      prepare: [
        {
          // `:has-text()` AND NOT `:text-is()` — the Gate 44 finding, unchanged:
          // `Button` renders its label in a child `<span>`, and `:text-is`
          // matches an element's own immediate text, so it returns zero.
          control: '.mvp-add-receipts__sources .mn-btn:has-text("Photo Gallery")',
          controlName: 'Photo Gallery',
          action: 'chooseFiles',
          value: 'e2e/fixtures/receipt-capture.jpg',
          // THE TYPE BADGE, AND IT IS THE STRONGEST AVAILABLE SETTLE TARGET.
          // Asserting it present EXACTLY ONCE proves exactly one tile staged —
          // a step that double-fired, or a `multiple` that admitted the file
          // twice, fails here rather than minting a grid nobody asked for. Its
          // text proves the badge is derived from the file's own name.
          settlesOn: '.mvp-add-receipts__badge',
          settlesText: 'jpg',
        },
      ],
    },
  },
  // ── 4 · THE PROCESSING MOMENT ─────────────────────────────────────────────
  //
  // THE ONLY ONE OF THE FOUR THAT FIGMA DRAWS NO FRAME FOR. The mockup goes
  // straight from capture to "Receipt added"; a flow that shows the user nothing
  // while it works is a defect in the flow, and the DS ships `Loader`, so this
  // is a MOCKUP gap rather than a component gap and is built rather than
  // registered.
  //
  // IT IS DETERMINISTIC BECAUSE OF TWO SEPARATE FIXES, and neither alone is
  // enough:
  //
  //   `installExtractionStub`  — the seam never settles, so the surface is
  //                              permanent instead of being a race against a
  //                              real implementation.
  //   `finishAnimations`       — the spinner is an INFINITE animation, so it is
  //                              pinned to its own first frame instead of being
  //                              skipped and rendering at an arbitrary angle.
  //
  // Without the first the state would flicker past; without the second the
  // baseline would differ every run. Both are documented where they live.
  //
  // NO `confirm`, AND THAT IS NOT AN OVERSIGHT. `confirm` asserts the dialog is
  // GONE afterwards; pressing Save here leaves the modal open and swaps its
  // content, so the second prepare step is the honest expression and `dialogs`
  // stays `['Add receipts']`.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'add-saving',
      control: '.mvp-receipts__add .mn-btn',
      controlLabel: 'Add new receipt',
      title: 'Add receipts',
      prepare: [
        {
          control: '.mvp-add-receipts__sources .mn-btn:has-text("Photo Gallery")',
          controlName: 'Photo Gallery',
          action: 'chooseFiles',
          value: 'e2e/fixtures/receipt-capture.jpg',
          settlesOn: '.mvp-add-receipts__badge',
          settlesText: 'jpg',
        },
        {
          // SAVE EXISTS ONLY ONCE SOMETHING IS STAGED — it is ABSENT, not
          // disabled, when the grid is empty (the Gate 44 chip ruling). So this
          // step is only reachable after the one above, and the footer holds
          // exactly one primary button at that point.
          control: '.mn-modal__footer .mn-btn--primary',
          controlName: 'Save',
          action: 'click',
          settlesOn: '.mvp-capturing__label',
          settlesText: 'Reading your receipt…',
        },
      ],
    },
  },
  // ── 5 · THE RECEIPT VIEWER, LINKED (Gate 51) ──────────────────────────────
  //
  // Figma `1266:14285`, as drawn: image, "Linked" pill, the transaction's row,
  // Unlink receipt and Delete receipt. Opened by TAPPING A CARD — the card is a
  // `<button>` named by its file, which is also the dialog's title.
  //
  // `receipt-aeonbig01` ("IMG_4806.jpg") AND NOT FIGMA'S "IMG_4821.jpg": it is
  // the receipt `detail-linked` shows inside the transaction sheet and the one
  // `unlink.spec.ts` exercises, so one record is photographed on every surface
  // that shows it. Its card is the sixth in September, below the fold — the
  // click scrolls, and `resetPageScroll` returns the document to 0 for capture.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view',
      control: '.mvp-receipt-card:has-text("IMG_4806.jpg")',
      controlLabel: 'IMG_4806.jpg',
      title: 'IMG_4806.jpg',
    },
  },
  // ── 6 · THE RECEIPT VIEWER, UNLINKED ──────────────────────────────────────
  //
  // NOT DRAWN — built by Gate 51 ruling 4, and COMPLETED at Gate 51-B. That
  // gate shipped the image and Delete receipt only and deferred the rest; the
  // state now also draws the Receipt details block with its Edit link and a
  // primary "Link to transaction" above Delete.
  // ITS OWN STATE BECAUSE IT IS ITS OWN LAYOUT: no pill, no row, a different
  // footer, a shorter card. No seeded receipt ships unlinked, so the state is
  // reached the way a user reaches it — Unlink, pressed inside the viewer, which
  // flips in place rather than closing. The same record as `view`, so the two
  // baselines differ by the link and by nothing else.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view-unlinked',
      control: '.mvp-receipt-card:has-text("IMG_4806.jpg")',
      controlLabel: 'IMG_4806.jpg',
      title: 'IMG_4806.jpg',
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn:has-text("Unlink receipt")',
          controlName: 'Unlink receipt',
          action: 'click',
          // THE FOOTER'S WHOLE TEXT, which is simultaneously the proof that
          // Unlink is GONE, that "Link to transaction" has ARRIVED in its place
          // and that Delete receipt REMAINS beneath it. One modal is open, so
          // exactly one footer exists.
          //
          // IT READ JUST "Delete receipt" UNTIL GATE 51-B, and that gate's
          // unlinked footer gained its first button — so this assertion went red
          // on four tests, correctly, and was updated rather than loosened. A
          // `toContainText` here would have absorbed the change silently, which
          // is the whole reason it reads the WHOLE text.
          settlesOn: '.mn-modal__footer',
          settlesText: 'Link to transactionDelete receipt',
        },
      ],
    },
  },
  // ── 7 · THE DELETE CONFIRMATION, OVER THE VIEWER ──────────────────────────
  //
  // NOT DRAWN — built by ruling 5. A NEW RENDERED SURFACE, and a TWO-STACK one:
  // Cancel must return to the viewer unchanged, so the confirmation opens over
  // it rather than instead of it. Opened by a prepare step, so ONE dialog is
  // open at the settle and TWO at capture — the shape `opens` and `dialogs`
  // were split for at Gate 50-A. DOM order: the viewer portals first.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view-delete',
      control: '.mvp-receipt-card:has-text("IMG_4806.jpg")',
      controlLabel: 'IMG_4806.jpg',
      title: 'IMG_4806.jpg',
      opens: ['IMG_4806.jpg'],
      dialogs: ['IMG_4806.jpg', 'Delete receipt?'],
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn:has-text("Delete receipt")',
          controlName: 'Delete receipt',
          action: 'click',
          settlesOn: '.mvp-receipt-delete__body',
          settlesText:
            "This removes the receipt and its image from your library. It can't be undone.",
        },
      ],
    },
  },
  // ── 8 · THE MANUAL LINK PICKER ────────────────────────────────────────────
  //
  // GATE 51-B, ITEM L. NOT DRAWN — no Figma frame exists for it, and Teku ruled
  // (decision 1B) that it is designed from this app's own behaviour.
  //
  // A VIEW INSIDE THE VIEWER, NOT A SECOND OVERLAY (principle P1), which is why
  // `dialogs` names ONE dialog under a DIFFERENT title than `opens` does: the
  // Modal's accessible name follows its `title`, and the title is the view's.
  // That asymmetry is the whole point of the Gate 50-A field split arriving in
  // a third shape — one stack that RENAMES rather than a second stack.
  //
  // REACHED THROUGH TWO REAL CLICKS, because the picker is only reachable from
  // the UNLINKED state and no seeded receipt ships unlinked. The first step's
  // settle reads the footer's WHOLE text, which simultaneously proves Unlink is
  // gone, "Link to transaction" has arrived, and Delete is still beneath it.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view-picker',
      control: '.mvp-receipt-card:has-text("IMG_4806.jpg")',
      controlLabel: 'IMG_4806.jpg',
      title: 'IMG_4806.jpg',
      opens: ['IMG_4806.jpg'],
      dialogs: ['Link to transaction'],
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn:has-text("Unlink receipt")',
          controlName: 'Unlink receipt',
          action: 'click',
          settlesOn: '.mn-modal__footer',
          settlesText: 'Link to transactionDelete receipt',
        },
        {
          control: '.mn-modal__footer .mn-btn:has-text("Link to transaction")',
          controlName: 'Link to transaction',
          action: 'click',
          // THE CONTEXT LINE, which proves the picker opened AND which receipt
          // it is matching against — a heading alone would prove only the first.
          // Gate 90 (14B): the 2025 receipt shows its year against 2026.
          settlesOn: '.mvp-link-picker__context',
          settlesText: 'Aeon Big · 04 Sept 2025, 13:45 · RM 429.19',
        },
      ],
    },
  },
  // ── 9 · THE RECEIPT EDITOR ────────────────────────────────────────────────
  //
  // GATE 51-B, ITEM E. NOT DRAWN. Reached from the LINKED state in ONE click,
  // deliberately: the Edit link renders in both viewer states, and entering
  // from the linked one also proves the details block reached the state Figma
  // DOES draw rather than only the undrawn one.
  //
  // IT IS THE SUITE'S ONLY RENDER OF A NATIVE `date`, `time` OR `number` INPUT.
  // Those are the composition choice most at risk of looking wrong inside a DS
  // `Field`, and a computed-style assertion cannot see a platform-drawn
  // calendar glyph or a spinner — only a baseline can.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view-editor',
      control: '.mvp-receipt-card:has-text("IMG_4806.jpg")',
      controlLabel: 'IMG_4806.jpg',
      title: 'IMG_4806.jpg',
      opens: ['IMG_4806.jpg'],
      dialogs: ['Edit receipt'],
      prepare: [
        {
          control: '.mvp-receipt-details .mn-link',
          controlName: 'Edit',
          action: 'click',
          settlesOn: '.mvp-receipt-editor__context',
          settlesText: 'IMG_4806.jpg',
        },
      ],
    },
  },
  // ── 10 · THE REPLACE CONFIRMATION, OVER THE PICKER ────────────────────────
  //
  // GATE 51-B, ITEM L. NOT DRAWN. A NEW RENDERED SURFACE and a TWO-STACK one,
  // like `view-delete` — but the stack underneath is a DIFFERENT VIEW of the
  // same Modal, so `dialogs` reads `['Link to transaction', ...]` rather than
  // the file name. It is the only state that photographs the pick path at all.
  //
  // THE ROW IS CHOSEN BY AMOUNT, NOT BY POSITION. `RM 26.29` names exactly one
  // row and goes on naming it if the sort order or the row count changes. An
  // `nth-child` would silently pick a different row the day a transaction is
  // added above it.
  //
  // THE OLD FORM OF THIS CLAIM — all 25 ledger magnitudes being distinct — IS
  // NO LONGER TRUE, and this locator does not need it to be. Gate 77 relocated
  // 28 goal contributions into the ledger and twelve of them are -250.00. What
  // it requires is that ITS amount names one row, which it still does;
  // distinctness across the whole ledger was always stronger than was needed.
  //
  // IT MUST BE A ROW THAT ALREADY HAS A RECEIPT, which is the whole trigger:
  // `txn-caring-0913` carries `receipt-caring01`. Picking a FREE row links
  // immediately with no confirmation, which is the behaviour
  // `link-picker.spec.ts` asserts instead.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view-replace',
      control: '.mvp-receipt-card:has-text("IMG_4806.jpg")',
      controlLabel: 'IMG_4806.jpg',
      title: 'IMG_4806.jpg',
      opens: ['IMG_4806.jpg'],
      dialogs: ['Link to transaction', "Replace this transaction's receipt?"],
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn:has-text("Unlink receipt")',
          controlName: 'Unlink receipt',
          action: 'click',
          settlesOn: '.mn-modal__footer',
          settlesText: 'Link to transactionDelete receipt',
        },
        {
          control: '.mn-modal__footer .mn-btn:has-text("Link to transaction")',
          controlName: 'Link to transaction',
          action: 'click',
          settlesOn: '.mvp-link-picker__context',
          settlesText: 'Aeon Big · 04 Sept 2025, 13:45 · RM 429.19',
        },
        {
          control: '.mvp-link-picker .mn-list-item:has-text("RM 26.29")',
          controlName: 'Caring Pharmacy Card Payment -RM 26.29 13 Sept, 18:50',
          action: 'click',
          settlesOn: '.mvp-receipt-delete__body',
          settlesText:
            "Caring Pharmacy's current receipt will move to your library, unlinked.",
        },
      ],
    },
  },
  // ── GATE 60 · A CAPTURE THE ENGINE COULD NOT READ ─────────────────────────
  //
  // THREE STATES, ONE PER SURFACE THE ADVISORY APPEARS ON, and each reached the
  // way a user reaches it: a real capture through the real buttons, answered by
  // `UNREAD_EXTRACTION` so the post-extraction surface exists at all.
  //
  // 1 · THE RECEIPTS TAB AFTER THE SAVE — where a bulk add lands. The card's
  // one-line advisory is the settle target. `confirm` because pressing Save
  // closes the modal: the dialog is the route here, not the surface.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'add-unread',
      control: '.mvp-receipts__add .mn-btn',
      controlLabel: 'Add new receipt',
      title: 'Add receipts',
      extraction: UNREAD_EXTRACTION,
      prepare: [
        {
          control: '.mvp-add-receipts__sources .mn-btn:has-text("Photo Gallery")',
          controlName: 'Photo Gallery',
          action: 'chooseFiles',
          value: 'e2e/fixtures/receipt-capture.jpg',
          settlesOn: '.mvp-add-receipts__badge',
          settlesText: 'jpg',
        },
      ],
      confirm: {
        control: '.mn-modal__footer .mn-btn--primary',
        controlLabel: 'Save',
        // EXACTLY ONE — the seeded ten all read, so only the new card may carry
        // it. A second would mean the rule fired on a transcribed receipt.
        settlesOn: '.mvp-receipt-card__advisory',
        settlesText: "Couldn't read this photo",
      },
    },
  },
  // 2 · THE VIEWER ON THAT RECEIPT — where the full advisory and the retake
  // live. The Save is a prepare step here rather than a `confirm`, because the
  // state continues past it: the card it produces is then opened. One dialog at
  // the settle (the bulk modal), one at capture (the viewer), different names.
  {
    route: '/finance',
    tab: { id: 'receipts', label: 'Receipts' },
    overlay: {
      id: 'view-unread',
      control: '.mvp-receipts__add .mn-btn',
      controlLabel: 'Add new receipt',
      title: 'Add receipts',
      opens: ['Add receipts'],
      dialogs: [UNREAD_CAPTURE_NAME],
      extraction: UNREAD_EXTRACTION,
      prepare: [
        {
          control: '.mvp-add-receipts__sources .mn-btn:has-text("Photo Gallery")',
          controlName: 'Photo Gallery',
          action: 'chooseFiles',
          value: 'e2e/fixtures/receipt-capture.jpg',
          settlesOn: '.mvp-add-receipts__badge',
          settlesText: 'jpg',
        },
        {
          control: '.mn-modal__footer .mn-btn--primary',
          controlName: 'Save',
          action: 'click',
          settlesOn: '.mvp-receipt-card__advisory',
          settlesText: "Couldn't read this photo",
        },
        {
          control: `.mvp-receipt-card:has-text("${UNREAD_CAPTURE_NAME}")`,
          controlName: UNREAD_CAPTURE_NAME,
          action: 'click',
          settlesOn: '.mn-inline-message__title',
          settlesText: "We couldn't read this photo",
        },
      ],
    },
  },
  // 3 · THE DETAIL SHEET AFTER A CAPTURE FROM A TRANSACTION — the other place a
  // user lands. The same unlinked row `detail` and `add-source` open, so the
  // three baselines differ by what the capture did and nothing else. The source
  // picker closes the moment a source is chosen, so one dialog at capture.
  {
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    overlay: {
      id: 'detail-unread',
      control: '.mvp-transactions__list > li:has-text("RM 250.75") .mn-list-item',
      controlLabel: 'Aeon Big Card Payment -RM 250.75 15 Sept, 22:03',
      title: 'Transaction details',
      extraction: UNREAD_EXTRACTION,
      prepare: [
        {
          control: '.mvp-txn-detail__prompt .mn-btn',
          controlName: 'Add Receipt',
          action: 'click',
          settlesOn: '.mvp-source-picker__panel',
          settlesText: 'Photo GalleryCameraReceipt libraryCancel',
        },
        {
          control: '.mvp-source-picker__row:has-text("Photo Gallery")',
          controlName: 'Photo Gallery',
          action: 'chooseFiles',
          value: 'e2e/fixtures/receipt-capture.jpg',
          settlesOn: '.mn-inline-message__title',
          settlesText: "We couldn't read this photo",
        },
      ],
    },
  },
  // ── GATE 71 · FLOW 10 — CREATE, EDIT AND DELETE A BUDGET ──────────────────
  //
  // FIVE STATES, each a surface no other state photographs. The Create modal is
  // Figma's `Finance_Budget_add budget` (`1266:14335`); its category menu is
  // the reference `Select` drawn expanded beside it (`1266:14336`), ticked with
  // the same two categories Figma ticks. Edit, its delete confirmation and the
  // Budget tab after a delete are undrawn and built by Decisions 6 and 7A.
  //
  // THE EDIT STATES OPEN `budget-monthly`, the seven-category budget, so the
  // confirmation's body names it and the post-delete tab shows Entertainment
  // alone above Add New.
  {
    route: '/finance',
    tab: { id: 'budget', label: 'Budget' },
    overlay: {
      id: 'create',
      control: '.mn-card-monthly-budget__add-new',
      controlLabel: 'Add New Budget',
      title: 'Create A Budget',
    },
  },
  {
    route: '/finance',
    tab: { id: 'budget', label: 'Budget' },
    overlay: {
      id: 'create-category',
      control: '.mn-card-monthly-budget__add-new',
      controlLabel: 'Add New Budget',
      title: 'Create A Budget',
      /*
        THE PICKER IS A VIEW SINCE GATE 74-B, so the dialog it captures is
        named 'Select category', not 'Create A Budget' — hence `dialogs`.
        The rows are a DS `OptionList`, so they are located by the listbox
        rather than by the retired `.mvp-budget-form__menu` wrapper.
      */
      dialogs: ['Select category'],
      prepare: [
        {
          control: '.mvp-budget-form .mn-select__input',
          controlName: 'Category',
          action: 'click',
          settlesOn: '.mn-option-list[role="listbox"]',
          settlesText: TRANSACTION_CATEGORIES.map((c) => c.label).join(''),
        },
        {
          control: '.mn-option-list [role="option"]:has-text("Dining & Leisure")',
          controlName: 'Dining & Leisure',
          action: 'click',
          settlesOn: '.mn-option-list [role="option"][aria-selected="true"]',
          settlesText: 'Dining & Leisure',
        },
        {
          control: '.mn-option-list [role="option"]:has-text("Shopping")',
          controlName: 'Shopping',
          action: 'click',
          /*
            THE FOOTER IS THE SETTLE, because it is the one assertion that
            proves the count is derived from the draft rather than drawn: two
            rows ticked must read "Add 2 Categories".

            THE COMMIT CELL, NOT THE WHOLE FOOTER (Gate 113). The footer now
            holds the form's buttons too, ghosted and inert, so
            `.mn-modal__footer .mn-btn` resolves to three buttons; the commit
            cell names exactly one.
          */
          settlesOn: '.mvp-budget-footer__commit .mn-btn',
          settlesText: 'Add 2 Categories',
        },
      ],
    },
  },
  // GATE 71-B · THE INVALID APPEARANCE, NOW THAT OPENING IS CLEAN. Decision 2C
  // moved the red to after touch or a Save attempt, so `create` no longer shows
  // it — and without this state no baseline would. One press of Save Budget on
  // the EMPTY form: nothing is saved, every invalid field turns red, and focus
  // moves to the first (Name). The settle proves both halves at once: exactly
  // one invalid field holds focus, and it is Name.
  //
  // A FOCUSED INVALID FIELD PAINTS THE FOCUS BORDER, NOT THE RED ONE — the DS's
  // `:focus-within` rule outranks `.mn-field--invalid` on specificity — so Name
  // reads blue here while Category, Amount and both dates read red.
  {
    route: '/finance',
    tab: { id: 'budget', label: 'Budget' },
    overlay: {
      id: 'create-attempt',
      control: '.mn-card-monthly-budget__add-new',
      controlLabel: 'Add New Budget',
      title: 'Create A Budget',
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn--primary',
          controlName: 'Save Budget',
          action: 'click',
          settlesOn: '.mvp-budget-form .mn-field--invalid:focus-within .mn-field__label',
          settlesText: 'Name *',
        },
      ],
    },
  },
  {
    route: '/finance/budget/budget-monthly',
    tab: null,
    overlay: {
      id: 'edit',
      control: '.mn-header-default__action .mn-link',
      controlLabel: 'Edit',
      title: 'Edit Budget',
    },
  },
  {
    route: '/finance/budget/budget-monthly',
    tab: null,
    overlay: {
      id: 'edit-delete',
      control: '.mn-header-default__action .mn-link',
      controlLabel: 'Edit',
      title: 'Edit Budget',
      opens: ['Edit Budget'],
      dialogs: ['Edit Budget', 'Delete budget?'],
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn--error',
          controlName: 'Delete budget',
          action: 'click',
          settlesOn: '.mvp-budget-delete__body',
          settlesText: BUDGET_DELETE_BODY,
        },
      ],
    },
  },
  {
    route: '/finance/budget/budget-monthly',
    tab: null,
    overlay: {
      id: 'deleted',
      control: '.mn-header-default__action .mn-link',
      controlLabel: 'Edit',
      title: 'Edit Budget',
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn--error',
          controlName: 'Delete budget',
          action: 'click',
          settlesOn: '.mvp-budget-delete__body',
          settlesText: BUDGET_DELETE_BODY,
        },
      ],
      confirm: {
        control: '.mn-modal__footer .mn-btn--error:has(span:text-is("Delete"))',
        controlLabel: 'Delete',
        settlesOn: '.mvp-finance-detail__toast .mn-toast-mobile',
        settlesText: 'Budget deleted.',
        landsOn: { route: '/finance', tab: { id: 'budget', label: 'Budget' } },
      },
    },
  },
  //
  // -- 30 . THE GOAL DRILL-DOWN'S "See All" CONTRIBUTIONS SHEET (Gate 78) -----
  //
  // ONE STATE, NOT TWO, AND BALI IS THE ONE THAT EARNS IT. The sheet's whole
  // reason for existing is that the list is longer than the screen can show, so
  // the state worth photographing is the goal with the most rows: Bali holds 16
  // contributions against the screen's four-row slice, where Emergency holds 12.
  // A second state on Emergency would re-photograph the same component against
  // the same component's behaviour with different numbers in it.
  //
  // IT IS THE ONLY CONTROL ON THAT SCREEN THIS GATE WIRES. Top-Up, Edit Goals,
  // the auto-save toggle and both pencils are drawn and inert until Gate 81, so
  // none of them can open anything for the walk to find.
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'contributions',
      control: '.mvp-goal-detail__contributions .mn-link',
      controlLabel: 'See All',
      title: 'Contributions',
    },
  },

  /*
    Flow 11 (Gate 80) - the smart insight, opened from the promotion banner on
    the one commitment that carries an offer.

    A `Modal` DESPITE THE LAYER NAME. Figma calls the inner node "Bottom Sheet"
    and draws it at x=16, 343 wide, all corners rounded - which is a Modal.
    Flow 9 hit that same name three times; geometry wins.
  */
  {
    route: '/finance/plans/commitments/commitment-internet',
    tab: null,
    overlay: {
      id: 'insight',
      control: '.mn-inline-message--ai .mn-btn:has-text("View")',
      controlLabel: 'View',
      title: 'Smart insights',
    },
  },

  /*
    Flow 11 (Gate 80) - the education panel, STACKED OVER the insight rather
    than replacing it. `1266:14342` draws TWO `Modal` nodes, the insight still
    there behind a second `Blanket`, which is why this declares the Gate 50-A
    split: ONE dialog at the opening settle, TWO at capture.
  */
  {
    route: '/finance/plans/commitments/commitment-internet',
    tab: null,
    overlay: {
      id: 'education',
      control: '.mn-inline-message--ai .mn-btn:has-text("View")',
      controlLabel: 'View',
      title: 'Smart insights',
      opens: ['Smart insights'],
      dialogs: ['Smart insights', 'Smart Savings Insights'],
      prepare: [
        {
          control: '.mvp-insight__learn',
          controlName: 'How Monarch find savings',
          action: 'click',
          // THE PANEL'S OWN FOOTNOTE, which proves the education modal opened
          // AND that its body rendered - a heading alone would prove only that
          // a second dialog appeared.
          settlesOn: '.mvp-education__footnote',
          settlesText: 'Monarch suggests and you decide.',
        },
      ],
    },
  },
  //
  // -- 37-38 . THE TOP-UP MODAL, AND THE WRITE IT MAKES (Gate 81) -----------
  //
  // TWO STATES, AND THE SECOND ONE IS THE POINT. The first photographs a new
  // rendered surface; the second photographs THE GOAL SCREEN AFTER A WRITE,
  // which is the only instrument in this suite that can see a derived figure
  // fail to move. A balance that did not change is invisible to every
  // structural assertion — it is still a well-formed number in the right place
  // — so it is pinned as pixels, in the one place a user would notice it.
  //
  // BALI RATHER THAN EMERGENCY FUNDS, for `contributions`' reason one block up:
  // it is the goal the other Flow 11 states already use, so the two Top-Up
  // baselines differ from the existing goal-detail ones by the modal and the
  // write and by nothing else.
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'topup',
      // ONE PRIMARY IN THAT BAR: Top-Up is primary, "Edit Goals" is secondary.
      control: '.mvp-finance-detail__actions .mn-btn--primary',
      controlLabel: 'Top-Up',
      title: 'Top-Up',
    },
  },
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'topped-up',
      control: '.mvp-finance-detail__actions .mn-btn--primary',
      controlLabel: 'Top-Up',
      title: 'Top-Up',
      prepare: [
        {
          control: '.mvp-topup input[name="amount"]',
          // THE TRAILING `*` IS PART OF THE NAME. DS `Field` renders the
          // required marker INSIDE the `<label>`, so the computed accessible
          // name is "Amount (RM) *" and not "Amount (RM)" — found by this
          // assertion failing, which is the assertion doing its job.
          controlName: 'Amount (RM) *',
          action: 'fill',
          // RM 125.50 — TWO DECIMALS ON PURPOSE, so the write exercises the
          // sen path rather than a whole ringgit, and NOT a magnitude the seed
          // already holds (measured: the 254 seeded rows carry 162 distinct
          // magnitudes and 125.50 is not among them — re-measured at Gate 82;
          // at 53 rows it was 32), so the row this creates
          // cannot be confused with a seeded one by a figure-based locator.
          value: '125.50',
          /*
            THE SETTLE IS THE FORM'S OWN PREVIEW, AND IT IS NOT VACUOUS. That
            element does not exist until the amount is VALID — the modal
            renders it only when `topUpDraftErrors().amount` is false — so
            `toHaveCount(1)` alone proves the fill landed and passed the rules,
            and the text proves it landed as the right figure. 5,040.00 +
            125.50 = 5,165.50, which the confirm step below then re-asserts
            from the goal screen.
          */
          settlesOn: '.mvp-topup__preview',
          settlesText: 'Bali Trip: RM 5,165.50 of RM 9,000.00 after this',
        },
      ],
      confirm: {
        control: '.mn-modal__footer .mn-btn--primary',
        controlLabel: 'Confirm Top-Up',
        /*
          THE SETTLE IS A FIGURE THE WRITE MOVED, not merely the modal having
          closed. `.mn-progress-bar__current` printed RM 5,040.00 a moment ago
          and prints the stored `savedAmount`, so this assertion fails if the
          goal half of the three-way write did not land — which is exactly the
          defect this gate is most likely to ship.

          NO `landsOn`: a Top-Up does not navigate. The user stays on the goal
          screen and watches it change, which is why there is no toast.
        */
        settlesOn: '.mvp-goal-detail .mn-progress-bar__current',
        settlesText: 'RM 5,165.50',
      },
    },
  },
  //
  // -- 39 . THE GOAL LIFECYCLE (Gate 81-B) -----------------------------------
  //
  // SIX STATES FOR FIVE WRITERS, and the sixth is the one that matters most:
  // `goal-deleted` photographs the Plans tab AFTER a goal has been closed, and
  // a card that failed to disappear is invisible to every other instrument
  // here. Gate 81's lesson, in the opposite direction.
  //
  // THE IMAGE PICKER GETS NO STATE. Its OS dialog cannot be photographed
  // (Flow 9's permanent, stated gap) and the user-visible consequence of the
  // write is the ABSENCE of the "Ai Image" badge, which `toHaveCount(0)`
  // asserts more precisely than a picture — Gate 79's ruling on exactly this
  // trade, taken again here rather than re-argued.
  //
  {
    route: '/finance',
    tab: { id: 'plans', label: 'Plans' },
    overlay: {
      id: 'add-goal',
      // The Goals heading's own link. Scoped to the first section so the
      // Commitments heading — which deliberately offers none — cannot be hit.
      control: '.mvp-plans__section:first-of-type .mn-link',
      controlLabel: 'Add New',
      title: 'Add a Goal',
    },
  },
  {
    route: '/finance',
    tab: { id: 'plans', label: 'Plans' },
    overlay: {
      id: 'add-goal-source',
      control: '.mvp-plans__section:first-of-type .mn-link',
      controlLabel: 'Add New',
      /*
        ⚠ `opens` AND `dialogs` DIVERGE, WHICH IS WHAT THAT PAIR EXISTS FOR.
        The Modal is named by its `title`, and the title BECOMES THE TASK when
        the picker view opens — so the dialog that opened as "Add a Goal" is
        named "Select funding source" at capture. One stack that RENAMES,
        rather than a second stack that appears; Gate 74-B's finding, and the
        reason a `getByRole('dialog', { name })` locator breaks here.
      */
      title: 'Add a Goal',
      dialogs: ['Select funding source'],
      prepare: [
        {
          /*
            THE INPUT, NOT THE `.mn-select` WRAPPER — `Select` puts its name on
            the inner <input>, so the wrapping <div> has none. The budget form's
            category trigger names the same element for the same reason.

            AND THE NAME IS THE VISIBLE LABEL, CAPITAL S. Both `Field` and
            `Select` render a real <label>, which WINS over the `ariaLabel`
            prop — that prop is documented as the name to use when there is no
            visible label, and this control has one. Found by this assertion
            reporting "Funding Source" where the prop says "Funding source".
          */
          control: '.mvp-goal-form__source .mn-select__input',
          controlName: 'Funding Source',
          action: 'click',
          /*
            THE SETTLE IS A ROW OF THE LIST, NOT THE LISTBOX, because the
            listbox's own text is every label concatenated — Gate 80-B spent a
            failing assertion discovering that. One row names one thing.
          */
          settlesOn: '.mn-option-list [role="option"]:has-text("Main")',
          settlesText: 'Main · RM 27,978.59',
        },
      ],
    },
  },
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'edit-goal',
      // ONE SECONDARY IN THAT BAR: Top-Up is primary, "Edit Goals" is secondary.
      control: '.mvp-finance-detail__actions .mn-btn--secondary',
      // "Edit Goals", PLURAL, ON A SINGLE-GOAL SCREEN — transcribed, not
      // corrected: inventory A4 records it as a Figma source inconsistency and
      // files it "recorded, not corrected".
      controlLabel: 'Edit Goals',
      title: 'Edit Goal',
    },
  },
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'goal-delete',
      control: '.mvp-finance-detail__actions .mn-btn--secondary',
      controlLabel: 'Edit Goals',
      title: 'Edit Goal',
      /*
        TWO STACKS AT CAPTURE, in DOM order: the Edit form underneath and the
        confirmation over it. Both portal to `document.body`, so the one that
        mounts second is appended second and paints on top — the list reads
        bottom-of-stack first.
      */
      dialogs: ['Edit Goal', 'Delete goal?'],
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn--error',
          controlName: 'Delete goal',
          action: 'click',
          /*
            THE SETTLE IS THE CONFIRMATION'S OWN BODY, AND IT NAMES THE MONEY.
            That sentence is derived — the goal's stored balance and its funding
            account's name — so this assertion fails if the confirmation is
            built from the wrong goal, and it is the one place a reader can see
            that closing a goal MOVES money rather than destroying it.
          */
          settlesOn: '.mvp-goal-delete__body',
          settlesText:
            "This closes 'Bali Trip' and returns RM 5,040.00 to Main. Its past contributions stay in your transactions. This can't be undone.",
        },
      ],
    },
  },
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'goal-deleted',
      control: '.mvp-finance-detail__actions .mn-btn--secondary',
      controlLabel: 'Edit Goals',
      title: 'Edit Goal',
      prepare: [
        {
          control: '.mn-modal__footer .mn-btn--error',
          controlName: 'Delete goal',
          action: 'click',
          settlesOn: '.mvp-goal-delete__body',
          settlesText:
            "This closes 'Bali Trip' and returns RM 5,040.00 to Main. Its past contributions stay in your transactions. This can't be undone.",
        },
      ],
      confirm: {
        // THE CONFIRMATION'S OWN Delete, NAMED BY ITS LABEL. The Edit form's
        // "Delete goal" is still mounted behind it and carries the same class,
        // so a bare `.mn-btn--error` is ambiguous by two — the budget delete
        // state solves it the same way and this reuses that selector exactly.
        control: '.mn-modal__footer .mn-btn--error:has(span:text-is("Delete"))',
        controlLabel: 'Delete',
        /*
          ⚠ WHAT THIS PHOTOGRAPHS AND WHAT IT CANNOT. The capture shows the
          Plans tab with ONE goal card where there were two, and the toast. It
          does NOT show the money: the funding account's balance and the Savings
          Goals total both live on the OVERVIEW tab, and navigating somewhere
          else purely to photograph them would invent a destination. Gate 81
          made the identical call for the Top-Up's source balance. The money is
          asserted in `goal-writers.spec.ts`, through the app's own controls.
        */
        settlesOn: '.mvp-finance-detail__toast .mn-toast-mobile',
        settlesText: 'Goal deleted.',
        landsOn: { route: '/finance', tab: { id: 'plans', label: 'Plans' } },
      },
    },
  },
  {
    route: '/finance/plans/goals/goal-bali-trip',
    tab: null,
    overlay: {
      id: 'autosave-edit',
      control: '.mvp-goal-detail__autosave-edit',
      // AN ICON-ONLY BUTTON, so its accessible name is its `aria-label` and its
      // text content is "". `toHaveAccessibleName` is what `openOverlay` asserts
      // — the Gate 43 correction, and this is the control that needs it.
      controlLabel: 'Edit auto-save amount',
      title: 'Auto-Save amount',
    },
  },
  /*
    GATE 87 — Settings. `/settings` itself is a ROUTE state (parsed from
    `App.tsx`); these two are the Reset data confirmation and what it leaves.

    THE CONFIRMATION NAMES THE MONEY. Its body is derived from the seed's two
    cash balances, so the capture fails if it is built from the wrong data.
  */
  {
    route: '/settings',
    tab: null,
    overlay: {
      id: 'reset',
      control: '.mvp-settings__action .mn-btn',
      controlLabel: 'Reset data',
      title: 'Reset demo data?',
    },
  },
  {
    route: '/settings',
    tab: null,
    overlay: {
      id: 'reset-done',
      control: '.mvp-settings__action .mn-btn',
      controlLabel: 'Reset data',
      title: 'Reset demo data?',
      confirm: {
        // The page's own "Reset data" sits OUTSIDE the modal, so the footer's
        // error-toned button is the confirmation's Reset and nothing else.
        control: '.mn-modal__footer .mn-btn--error',
        controlLabel: 'Reset',
        /*
          THE NOTICE APPEARS ONLY ONCE THE RESET'S WRITE COMMITTED — the screen
          raises it after `await resetToSeed()`, and only while the store is
          still saving. So this settle is also the proof the write landed. NO
          `landsOn`: a reset holds no record id, so the user stays on Settings.
        */
        settlesOn: '.mvp-notice .mn-toast-mobile',
        settlesText: 'Demo data restored.',
      },
    },
  },
]

/**
 * THE APP'S OWN DATABASE SHAPE, READ OUT OF `src/persistence/store.ts` — Gate 88.
 *
 * A store preset has to create the database the app will open, so it needs the
 * database's name, its version and its object stores — and if the harness held
 * those as literals, a future schema bump would leave every preset creating a
 * stale database while the app quietly upgraded or failed past it (F8).
 *
 * ONLY `DB_NAME` IS EXPORTED. The version is a module-private `const` and the
 * stores are created inline in the `upgrade` callback, and `store.ts` is not
 * importable here anyway: evaluating it opens a `BroadcastChannel`, which would
 * hold the Node worker open. So they are PARSED from its source, the same
 * technique this file already uses for the router and the tab lists — and every
 * parse throws rather than guess, including the check that `openDB` is really
 * called with the two constants it found.
 */
function parseStoreDatabase(): {
  name: string
  version: number
  stores: string[]
  recordStore: string
  metaKey: string
} {
  const path = resolve(SRC_DIR, 'persistence', 'store.ts')
  const source = stripComments(readSource(path))
  const one = (pattern: RegExp, what: string): string => {
    const match = source.match(pattern)
    if (!match) throw new Error(`harness: could not find ${what} in ${path}`)
    return match[1]
  }
  const name = one(/export const DB_NAME = '([^']+)'/, 'DB_NAME')
  const version = Number(one(/const DB_VERSION = (\d+)/, 'DB_VERSION'))
  if (!/openDB<\w+>\(DB_NAME, DB_VERSION,/.test(source)) {
    throw new Error(`harness: ${path} no longer opens the database with DB_NAME and DB_VERSION`)
  }
  const upgrade = one(/upgrade\(\w*\)\s*\{([\s\S]*?)\n\s*\},/, 'the upgrade callback')
  const stores = [...upgrade.matchAll(/createObjectStore\('([^']+)'\)/g)].map((m) => m[1])
  if (stores.length === 0) throw new Error(`harness: no createObjectStore call in ${path}'s upgrade`)
  // The store `readRaw` reads the records from, and the key it reads the
  // metadata under — the two places a snapshot has to land for hydrate to see it.
  const readRaw = one(/(async function readRaw\([\s\S]*?\n\})/, 'readRaw')
  const recordStore = (readRaw.match(/const recordStore = tx\.objectStore\('([^']+)'\)/) ?? [])[1]
  const metaKey = (readRaw.match(/meta: byKey\.get\('([^']+)'\)/) ?? [])[1]
  if (!recordStore || !stores.includes(recordStore)) {
    throw new Error(`harness: readRaw's record store not found among ${stores.join(', ')}`)
  }
  if (!metaKey) throw new Error(`harness: readRaw's metadata key not found in ${path}`)
  return { name, version, stores, recordStore, metaKey }
}

const STORE_DATABASE = parseStoreDatabase()

/**
 * Write a preset's snapshot INSIDE the database's versionchange transaction,
 * before any page script runs.
 *
 * WHY THE APP CANNOT HYDRATE BEFORE THE WRITE LANDS — a guarantee, not a timing
 * hope. Init scripts run before the page's own scripts, so this `open` is the
 * first request in the database's connection queue and the app's `openDB` is
 * queued behind it. A fresh Playwright context has no database, so this open
 * runs an UPGRADE and the records are written inside it; and IndexedDB does not
 * process a later open until an earlier one, upgrade included, has finished. So
 * the app's `readRaw` sees the records.
 *
 * ON A RELOAD THE DATABASE EXISTS, no upgrade runs and nothing is written — so a
 * test's own writes survive its reload, which is the reload rule.
 */
export async function installStorePreset(page: Page, preset: StorePreset): Promise<void> {
  const meta: StoredMeta = {
    schemaVersion: SCHEMA_VERSION,
    seedFingerprint: seedFingerprint(),
    revision: 1,
  }
  const entries = { [STORE_DATABASE.metaKey]: meta, ...toStored(preset.edit(seedState())) }
  await page.addInitScript(
    ({ db, entries }) => {
      const request = indexedDB.open(db.name, db.version)
      request.onupgradeneeded = () => {
        for (const store of db.stores) request.result.createObjectStore(store)
        const records = request.transaction!.objectStore(db.recordStore)
        for (const [key, value] of Object.entries(entries)) records.put(value, key)
      }
      request.onsuccess = () => request.result.close()
    },
    { db: STORE_DATABASE, entries },
  )
}

/** Every list the UI can empty, emptied: receipts, goals and budgets. */
export const EMPTIED_RECEIPTS: StorePreset = {
  id: 'emptied',
  edit: (state) => ({ ...state, receipts: [] }),
}
export const EMPTIED_GOALS: StorePreset = {
  id: 'emptied',
  edit: (state) => ({ ...state, goals: [] }),
}
export const EMPTIED_BUDGETS: StorePreset = {
  id: 'emptied',
  edit: (state) => ({ ...state, budgets: [] }),
}

/**
 * A goal as "Add New" makes one: RM 0 saved, no ledger rows, the placeholder
 * image, auto-save off at 0 (`goalDraft.ts`). Its id is FIXED because the walk
 * needs a route to name and UUIDs are not stubbed in the harness (D-17), so the
 * route below is named by this preset rather than expanded from `GOALS`.
 */
export const NEW_GOAL: Goal = {
  id: 'goal-new-phone',
  name: 'New Phone',
  targetAmount: 5000,
  savedAmount: 0,
  targetDate: '2026-12-31',
  image: GOAL_PLACEHOLDER_IMAGE,
  imageOrigin: 'placeholder',
  fundingAccountId: 'main',
  autoSave: { isEnabled: false, amount: 0 },
}
export const WITH_NEW_GOAL: StorePreset = {
  id: 'new-goal',
  edit: (state) => ({ ...state, goals: [...state.goals, NEW_GOAL] }),
}

/**
 * A receipt ADDED A YEAR AFTER THE DATE PRINTED ON IT — Gate 90, Decision 15A.
 * `receipt-caring01` (printed 13 Sept 2025 18:50, linked to `txn-caring-0913`)
 * re-dated as added on 14 Aug 2026, the day before the pinned clock, so under
 * the default "Date added" order it sits alone under "August 2026" while every
 * other card stays under "September 2025". No seeded receipt is added in a
 * different year from the one printed on it, so without this no capture shows
 * the case 15A exists for. Only `addedAt` moves — no seed edit.
 */
export const YEAR_APART_ID = 'receipt-caring01'
export const YEAR_APART_ADDED_AT = '2026-08-14T10:05:00.000'
export const YEAR_APART: StorePreset = {
  id: 'year-apart',
  edit: (state) => ({
    ...state,
    receipts: state.receipts.map((r) =>
      r.id === YEAR_APART_ID ? { ...r, addedAt: YEAR_APART_ADDED_AT } : r,
    ),
  }),
}

/**
 * The ledger after one recategorisation — Gate 89: `txn-aeon-0915` (Aeon Big,
 * −RM 250.75, 15 Sept 2025) moved from Groceries to Dining & Leisure, the same
 * pick the `recategorised` overlay state makes through the real controls.
 *
 * THE EDIT CALLS THE APP'S OWN `recategorised()`, never a hand-written spread,
 * so this preset and the writer cannot disagree about what one change does.
 * Exported for `recategorise.spec.ts`.
 */
export const RECATEGORISED_ID = 'txn-aeon-0915'
export const RECATEGORISED_TO: TransactionCategoryId = 'dining'
export const RECATEGORISED: StorePreset = {
  id: 'recategorised',
  edit: (state) => ({
    ...state,
    transactions: state.transactions.map((t) =>
      t.id === RECATEGORISED_ID ? recategorised(t, RECATEGORISED_TO) : t,
    ),
  }),
}

/**
 * "All from this merchant" on Aeon Big -> Dining & Leisure — Gate 94. Calls the
 * app's own `recategorisedAllFrom` and `withCategoryRule`, so the preset and the
 * writer cannot disagree.
 */
/**
 * A RECIPIENT THE USER ADDED — Gate 101 (Flow 6). Figma's drawn payee, Gunther
 * Cenperk at Affin, exactly as the directory answers for him, with a FIXED id
 * and save time: a real save mints a UUID (Gate 85 D-9), which no baseline name
 * could carry. Reopening on it photographs the picker (the new recipient first,
 * R101-6) and the amount screen with the drawn silhouette (`1266:14388`).
 */
const GUNTHER = BANK_DIRECTORY.find((a) => a.accountNo === '6451352078')!
export const STORED_RECIPIENT: UserRecipient = {
  id: 'recipient-stored-gunther',
  name: GUNTHER.name,
  kind: GUNTHER.kind,
  accountNo: GUNTHER.accountNo,
  bankCode: GUNTHER.bankCode,
  mark: { kind: 'placeholder' },
  addedAt: '2026-08-15T09:41:00',
}
export const WITH_NEW_RECIPIENT: StorePreset = {
  id: 'new-recipient',
  edit: (state) => ({ ...state, userRecipients: [...state.userRecipients, STORED_RECIPIENT] }),
}

/**
 * THREE MORE SAVED RECIPIENTS — Gate 103, one per headline Decision 35 can
 * print besides the drawn one: Wren (a young but busy account, (a) alone),
 * Orrin (an old but quiet account, (b) alone) and Delphine (a long-standing,
 * busy account, so only a large first payment, (c), flags her). Each is the
 * directory's own row with a FIXED id and save time, as `STORED_RECIPIENT` is.
 * No directory or seed change.
 */
function storedFromDirectory(name: string, id: string): UserRecipient {
  const account = BANK_DIRECTORY.find((a) => a.name === name)!
  return {
    id,
    name: account.name,
    kind: account.kind,
    accountNo: account.accountNo,
    bankCode: account.bankCode,
    mark: { kind: 'placeholder' },
    addedAt: '2026-08-15T09:41:00',
  }
}
export const STORED_WREN = storedFromDirectory('Wren Halloway', 'recipient-stored-wren')
export const STORED_ORRIN = storedFromDirectory('Orrin Teale', 'recipient-stored-orrin')
export const STORED_DELPHINE = storedFromDirectory('Delphine Marrow', 'recipient-stored-delphine')
export const WITH_RISK_PAYEES: StorePreset = {
  id: 'risk-payees',
  edit: (state) => ({
    ...state,
    userRecipients: [...state.userRecipients, STORED_WREN, STORED_ORRIN, STORED_DELPHINE],
  }),
}

/* ── Gate 103 — the high-risk alert (Flow 6 part 2) ─────────────────────────
   Each state opens the amount screen of a saved recipient on stored data, fills
   an amount, presses "Transfer money" and settles on the alert's own headline,
   so a send the rule did not flag fails before a baseline is minted. The
   screen is the opening surface (`opens: []`); the dialog is reached by the
   prepare steps (the Gate 93 review-state shape). */
const RISK_TRANSFER: (headline: string) => PrepareStep = (headline) => ({
  control: SEND_PRIMARY,
  controlName: 'Transfer money',
  action: 'click',
  settlesOn: '.mvp-risk__headline',
  settlesText: headline,
})
const riskFill = (value: string, balance: string): PrepareStep => ({
  control: SEND_AMOUNT,
  controlName: 'Transfer Amount',
  action: 'fill',
  value,
  settlesOn: '.mvp-send__balance',
  settlesText: `Your new balance${balance}`,
})
const riskWarning = (id: string, value: string, balance: string, headline: string): OverlayState => ({
  id,
  control: SEND_AMOUNT,
  controlLabel: 'Transfer Amount',
  title: 'Transfer Amount',
  opens: [],
  dialogs: ['High-Risk Transfer'],
  settlesOn: '.mvp-send',
  prepare: [riskFill(value, balance), RISK_TRANSFER(headline)],
})
// Figma's drawn send: RM 10,000.00 to Gunther, all three reasons.
const GUNTHER_FILL = riskFill('10000.00', 'RM 17,978.59')
export const RISK_ALERT_STATES: WalkState[] = [
  {
    route: `/transfer/send/${STORED_RECIPIENT.id}`,
    tab: null,
    store: WITH_NEW_RECIPIENT,
    overlay: riskWarning('risk-warning', '10000.00', 'RM 17,978.59', HEADLINE_DRAWN),
  },
  {
    // `1266:14383`: the explainer, one dialog at a time (R103-4).
    route: `/transfer/send/${STORED_RECIPIENT.id}`,
    tab: null,
    store: WITH_NEW_RECIPIENT,
    overlay: {
      id: 'risk-education',
      control: SEND_AMOUNT,
      controlLabel: 'Transfer Amount',
      title: 'Transfer Amount',
      opens: [],
      dialogs: ['Smart Fraud Protection'],
      settlesOn: '.mvp-send',
      prepare: [
        GUNTHER_FILL,
        RISK_TRANSFER(HEADLINE_DRAWN),
        {
          control: '.mvp-risk__learn .mn-link',
          controlName: 'How does Monarch detect this?',
          action: 'click',
          settlesOn: '.mvp-risk-education__title',
          settlesText: 'Smart Fraud Protection',
        },
      ],
    },
  },
  {
    // `1266:14384`: the second confirm, after the warning's "Proceed Anyway".
    route: `/transfer/send/${STORED_RECIPIENT.id}`,
    tab: null,
    store: WITH_NEW_RECIPIENT,
    overlay: {
      id: 'risk-confirm',
      control: SEND_AMOUNT,
      controlLabel: 'Transfer Amount',
      title: 'Transfer Amount',
      opens: [],
      dialogs: ['Proceed with high-risk transfer'],
      settlesOn: '.mvp-send',
      prepare: [
        GUNTHER_FILL,
        RISK_TRANSFER(HEADLINE_DRAWN),
        {
          control: '.mvp-risk-modal .mn-modal__footer .mn-btn--secondary',
          controlName: 'Proceed Anyway',
          action: 'click',
          settlesOn: '.mvp-risk__question',
          settlesText: 'You are choosing to proceed with a flagged high-risk transfer. Do you still want to continue?',
        },
      ],
    },
  },
  // The three other headlines (R103-11), each on its own saved recipient.
  {
    route: `/transfer/send/${STORED_WREN.id}`,
    tab: null,
    store: WITH_RISK_PAYEES,
    overlay: riskWarning('risk-warning', '100.00', 'RM 27,878.59', HEADLINE_NEW_ACCOUNT),
  },
  {
    route: `/transfer/send/${STORED_ORRIN.id}`,
    tab: null,
    store: WITH_RISK_PAYEES,
    overlay: riskWarning('risk-warning', '100.00', 'RM 27,878.59', HEADLINE_LOW_ACTIVITY),
  },
  {
    route: `/transfer/send/${STORED_DELPHINE.id}`,
    tab: null,
    store: WITH_RISK_PAYEES,
    overlay: riskWarning('risk-warning', '3000.00', 'RM 24,978.59', HEADLINE_LARGE_FIRST),
  },
]

/* ── Gate 106 — Decision 40 = B: the form's reference and note on the first send ──
   Three states, one per surface that prints them. The REVIEW is reached through
   the whole journey — the form saves a recipient and its two fields ride on into
   Flow 4's review — because the values exist only in the same journey's draft
   and no store preset can hold them. Lumen & Larch Florist (CIMB): a long-standing,
   busy business account, so a RM 100.00 send is not flagged (Decision 35) and the
   review is reached directly. The two DETAIL SHEETS reopen on stored data: one
   first send per body — a business send is a purchase (22A), a person send a
   transfer — built by the app's own `buildSend` and `transferDetailsFrom`, with a
   FIXED id and reference (a real send mints both at random; Gate 85 D-9). */
const PAYEE_NOTE = 'Flowers for Mum, 12th birthday'
export const STORED_FLORIST = storedFromDirectory('Lumen & Larch Florist', 'recipient-stored-florist')
export const WITH_PAYEE_SENDS: StorePreset = {
  id: 'payee-sends',
  edit: (state) => {
    const send = (
      recipient: UserRecipient,
      amountSen: number,
      minute: number,
      id: string,
      reference: string,
      details: ReturnType<typeof transferDetailsFrom>,
    ) => ({
      ...buildSend({
        recipient,
        accountId: 'main',
        amountSen,
        now: new Date(2026, 7, 15, 9, minute),
        transactions: state.transactions,
        rules: state.categoryRules,
        details,
      }),
      id,
      reference,
    })
    const florist = send(STORED_FLORIST, 18640, 30, 'txn-send-stored-florist', 'MNRC20260815G1060A',
      transferDetailsFrom({ reference: 'family-support', otherDetails: PAYEE_NOTE }))
    const gunther = send(STORED_RECIPIENT, 41230, 20, 'txn-send-stored-gunther', 'MNRC20260815G1060B',
      transferDetailsFrom({ reference: 'fund-transfer', otherDetails: '' }))
    return {
      ...state,
      userRecipients: [...state.userRecipients, STORED_RECIPIENT, STORED_FLORIST],
      transactions: [...state.transactions, florist, gunther],
      fiatAccounts: state.fiatAccounts.map((a) =>
        a.id === 'main' ? { ...a, balance: (toSen(a.balance) - 18640 - 41230) / 100 } : a,
      ),
    }
  },
}
const NR_CIMB: PrepareStep = {
  control: '.mvp-new-recipient__banks button:text-is("CIMB Bank")',
  controlName: 'CIMB Bank',
  action: 'click',
  settlesOn: NR_DETAILS_SUBTITLE,
  settlesText: 'Enter recipient details',
}
export const PAYEE_DETAILS_STATES: WalkState[] = [
  {
    // The review sheet with both rows, at the end of the journey (undrawn).
    route: '/transfer/new',
    tab: null,
    overlay: {
      id: 'payee-review',
      control: NR_ACCOUNT_NUMBER_ROW,
      controlLabel: 'Account Number',
      title: 'Account Number',
      opens: [],
      dialogs: ['Review transfer'],
      // ONE SURFACE ON BOTH SCREENS: the harness checks `settlesOn` after the
      // opening click AND again at capture, and this journey leaves the form for
      // the amount screen. Each screen has exactly one header title ("New
      // Transfer", then "Send money"); the bank list itself is proven by the
      // first prepare step, whose control exists only there.
      settlesOn: '.mn-header-default__title',
      prepare: [
        NR_CIMB,
        NR_FILL('8001234567', NR_DETAILS_SUBTITLE, 'Enter recipient details'),
        NR_PICKER('reference', 'Recipient Reference', 'Select recipient reference'),
        {
          control: '.mvp-new-recipient__picker [role="option"]:has-text("Family Support")',
          controlName: 'Family Support',
          action: 'click',
          settlesOn: NR_DETAILS_SUBTITLE,
          settlesText: 'Enter recipient details',
        },
        {
          control: '.mvp-new-recipient__form input[name="otherDetails"]',
          controlName: 'Other Payment Details (Optional)',
          action: 'fill',
          value: PAYEE_NOTE,
          settlesOn: NR_DETAILS_SUBTITLE,
          settlesText: 'Enter recipient details',
        },
        {
          control: '.mvp-new-recipient__actions .mn-btn--primary',
          controlName: 'Next',
          action: 'click',
          settlesOn: SEND_PRIMARY,
          settlesText: 'Transfer money',
        },
        riskFill('100.00', 'RM 27,878.59'),
        {
          control: SEND_PRIMARY,
          controlName: 'Transfer money',
          action: 'click',
          settlesOn: '.mvp-review__rows',
          settlesText:
            'ToLumen & Larch Florist8001234567 • CIMBFromMain · 6235474597 • MN' +
            `Recipient ReferenceFamily SupportOther Payment Details${PAYEE_NOTE}Your new balanceRM 27,878.59`,
        },
      ],
    },
  },
  {
    // A business send is a purchase: both rows after Payment Method.
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    store: WITH_PAYEE_SENDS,
    overlay: {
      id: 'payee-purchase',
      control: '.mvp-transactions__list > li:has-text("Lumen & Larch Florist") .mn-list-item',
      controlLabel: 'Lumen & Larch Florist Fund Transfer -RM 186.40 15 Aug, 09:30',
      title: 'Transaction details',
    },
  },
  {
    // A person send is a transfer: Recipient Reference only (no note typed),
    // before Monarch's own Reference.
    route: '/finance',
    tab: { id: 'transactions', label: 'Transactions' },
    store: WITH_PAYEE_SENDS,
    overlay: {
      id: 'payee-transfer',
      control: '.mvp-transactions__list > li:has-text("Gunther Cenperk") .mn-list-item',
      controlLabel: 'Gunther Cenperk Fund Transfer -RM 412.30 15 Aug, 09:20',
      title: 'Transaction details',
    },
  },
]

export const RECATEGORISED_ALL: StorePreset = {
  id: 'recategorised-all',
  edit: (state) => ({
    ...state,
    transactions: recategorisedAllFrom(state.transactions, 'Aeon Big', RECATEGORISED_TO),
    categoryRules: withCategoryRule(state.categoryRules, { merchant: 'Aeon Big', category: RECATEGORISED_TO }),
  }),
}

/**
 * MONARCH ACADEMY — Gate 109 (Flow 2). The two tabs are walked by the route and
 * tab derivation (`parseTabbedScreen` reads `AcademyScreen.tsx`'s `TABS`);
 * these are the three states the derivation cannot reach.
 *
 *  - `no-match`: App Guide's search with nothing to show (R107-3). Not a dialog:
 *    the `opens: []` branch, the screen as the surface (the Gate 92 shape).
 *  - `taxes`: Wealth Wisdom's Taxes chip, the one topic with no items, so the
 *    honest empty line shows (R107-2).
 *  - `essentials-done`: all six Essential Tasks done (Decision 46), reached by a
 *    stored recipient and one recategorised row — each written with the app's own
 *    values and writer (`STORED_RECIPIENT`, `recategorised()`), so the preset
 *    and the app cannot disagree about what "done" means.
 */
export const ESSENTIALS_DONE: StorePreset = {
  id: 'essentials-done',
  edit: (state) => ({
    ...state,
    userRecipients: [...state.userRecipients, STORED_RECIPIENT],
    transactions: state.transactions.map((t) =>
      t.id === RECATEGORISED_ID ? recategorised(t, RECATEGORISED_TO) : t,
    ),
  }),
}

const ACADEMY_SEARCH = '.mvp-academy input[aria-label="Search features"]'

export const ACADEMY_STATES: WalkState[] = [
  {
    route: '/academy',
    tab: null,
    overlay: {
      id: 'no-match',
      control: ACADEMY_SEARCH,
      controlLabel: 'Search features',
      title: 'Search features',
      opens: [],
      settlesOn: '.mvp-academy',
      prepare: [
        {
          control: ACADEMY_SEARCH,
          controlName: 'Search features',
          action: 'fill',
          value: 'zzz',
          settlesOn: '.mvp-no-results',
          settlesText: 'No features matchTry a feature name, like Budgets or Transfers.Clear search',
        },
      ],
    },
  },
  {
    route: '/academy',
    tab: { id: 'wealth-wisdom', label: 'Wealth Wisdom' },
    overlay: {
      id: 'taxes',
      control: '.mvp-academy__chips button:has-text("Taxes")',
      controlLabel: 'Taxes',
      title: 'Taxes',
      opens: [],
      settlesOn: '.mvp-academy__empty',
    },
  },
  { route: '/academy', tab: null, overlay: null, store: ESSENTIALS_DONE },
]

/**
 * THE STORE STATES — Gate 88. Enumerated and appended, never crossed with the
 * overlays or the tabs: the Gate α rule that a state is written down rather than
 * produced by a cross product, because most combinations mean nothing.
 *
 * Their slugs were checked against every existing baseline name: none collides
 * (`finance-transactions-empty` is the ledger's NO-RESULTS overlay, which is why
 * the preset id is `emptied`, not `empty`).
 */
export const STORE_STATES: WalkState[] = [
  { route: '/finance', tab: { id: 'receipts', label: 'Receipts' }, overlay: null, store: EMPTIED_RECEIPTS },
  { route: '/finance', tab: { id: 'plans', label: 'Plans' }, overlay: null, store: EMPTIED_GOALS },
  { route: '/finance', tab: { id: 'budget', label: 'Budget' }, overlay: null, store: EMPTIED_BUDGETS },
  { route: `/finance/plans/goals/${NEW_GOAL.id}`, tab: null, overlay: null, store: WITH_NEW_GOAL },
  // Gate 89 — every budget surface a recategorisation moves: the Budget tab
  // (Entertainment's card), and both drill-downs (Monthly's legend reorders;
  // Entertainment gains a row). Stored snapshots, because the write is on the
  // Transactions tab and these are other screens.
  { route: '/finance', tab: { id: 'budget', label: 'Budget' }, overlay: null, store: RECATEGORISED },
  { route: '/finance/budget/budget-monthly', tab: null, overlay: null, store: RECATEGORISED },
  { route: '/finance/budget/budget-entertainment', tab: null, overlay: null, store: RECATEGORISED },
  // Gate 94 — Entertainment after "All from this merchant": every in-range Aeon Big row.
  { route: '/finance/budget/budget-entertainment', tab: null, overlay: null, store: RECATEGORISED_ALL },
  // Gate 90 — a receipt card under a heading of a different year from its
  // printed date (Decision 15A).
  { route: '/finance', tab: { id: 'receipts', label: 'Receipts' }, overlay: null, store: YEAR_APART },
  // Gate 101 — a saved recipient: first in the picker, and the drawn amount screen.
  { route: '/transfer', tab: null, overlay: null, store: WITH_NEW_RECIPIENT },
  { route: `/transfer/send/${STORED_RECIPIENT.id}`, tab: null, overlay: null, store: WITH_NEW_RECIPIENT },
]

/**
 * THE MONARCH STEWARD — Gate 116 (Flow 3, Figma `1266:14407`). The sheet opens
 * from the FAB over Home as a history entry (Decision 67 = J); every answer is
 * reached through the app's own controls — a welcome chip, a follow-up chip, or
 * text typed into the composer and sent — never by writing the thread.
 *
 * ONE STATE PER ANSWER KIND: the welcome, the spending answer (Figma
 * `1266:14410`), the facts-only reduce answer, the week, the budgets, the goals,
 * Q5's extra-amount arithmetic, the investment refusal (`1266:14412`), search
 * (`1266:14411`) and the fallback. Each settles on the first received bubble's
 * whole text, so a derivation that moved fails here before a baseline is taken.
 * The refusal is taller than the sheet, so it has a second state scrolled to its
 * end (R116-17): the second idea row and the adviser line.
 */
const STEWARD_FAB = '.mvp-shell__fab'
const STEWARD_INPUT = '.mvp-steward__composer input'
const STEWARD_SEND = '.mvp-steward__composer button'
const STEWARD_ANSWER = '.mvp-steward__turn:last-child .mvp-steward__received .mn-chat-bubble:first-child'

/** A chip, settling on the sent bubble that carries its label. */
const stewardChip = (label: string): PrepareStep => ({
  control: `button.mn-prompt-chip:has-text("${label}")`,
  controlName: label,
  action: 'click',
  settlesOn: '.mvp-steward__turn:last-child .mn-chat-bubble--sent',
  settlesText: label,
})

/** A step that settles on the newest answer's first bubble instead. */
const settled = (step: PrepareStep, answer: string): PrepareStep => ({
  ...step,
  settlesOn: STEWARD_ANSWER,
  settlesText: answer,
})

/** Typed text: fill the composer (nothing is sent yet), then press Send. */
const stewardTyped = (text: string, answer: string): PrepareStep[] => [
  {
    control: STEWARD_INPUT,
    controlName: 'Message Monarch Steward',
    action: 'fill',
    value: text,
    settlesOn: '.mvp-steward__thread',
    settlesText: '',
  },
  { control: STEWARD_SEND, controlName: 'Send', action: 'click', settlesOn: STEWARD_ANSWER, settlesText: answer },
]

const stewardState = (id: string, prepare: PrepareStep[]): WalkState => ({
  route: '/',
  tab: null,
  overlay: {
    id,
    control: STEWARD_FAB,
    controlLabel: 'Open Monarch Steward',
    title: 'Monarch Steward',
    prepare,
  },
})

/**
 * The seed's answers, as the sheet renders them — the first received bubble's
 * whole text. Every figure is DERIVED (derive.ts), never copied from Figma; if
 * the seed or a derivation moves, these move with it, and the settle fails.
 */
export const STEWARD_ANSWERS = {
  spending:
    'You spent 27% less than last month: RM 686.09 from 01 Sept - 12 Sept, against RM 935.33 from 01 Aug - 12 Aug.',
  reduce:
    'No category rose from 01 Aug - 12 Aug to 01 Sept - 12 Sept.Your budgets and what they cover are on the Budget tab. Open Budgets',
  week:
    'Most of it went on Groceries: RM 157.75 of the RM 180.35 you spent from 06 Sept - 12 Sept.Groceries87% of the weekRM 157.75Dining & Leisure13% of the weekRM 22.60',
  budgets:
    'Each budget, for its own dates:Monthly Budget30 Aug - 20 Sept 2025Limit RM 7,500.00RM 2,608.83 spent65% leftEntertainment30 Aug - 20 Sept 2025Limit RM 1,000.00RM 123.76 spent87% leftOpen Budgets',
  goals:
    'Bali Trip: RM 3,960.00 to go. At your auto-save of RM 250.00 a month, that takes 16 months from September 2026, after your 20 Dec target.Emergency Funds: RM 960.00 to go. At your average of RM 1,400.00 a month from June 2026 to August 2026, that takes 1 month from September 2026, before your 30 Jun 2027 target.',
  extra:
    'With RM 100.00 more a month, counting from September 2026:Bali Trip: 12 months instead of 16 months, after your 20 Dec target.Emergency Funds: still 1 month, before your 30 Jun 2027 target.An illustration of the arithmetic only, not a recommendation.',
  refusal:
    'I can’t give personalized investment advice, but I can help you explore options based on your goals and current holdings.Current Allocation:RM 481,038.84Fixed Deposit:31.2% • RM 150,000.00Stocks:20.5% • RM 98,476.23Crypto Wallets:22.3% • RM 107,354.02Unit Trust:10.8% • RM 52,150.00Cash:8.9% • RM 42,978.59PRS:2.5% • RM 12,000.00Gold:0.4% • RM 2,000.00Savings Goals:3.3% • RM 16,080.00Exploration ideasIncrease emergency savingsIncrease financial safety netLearn more in Monarch AcademyFor personal investment advice, speak to a licensed adviser.',
  search:
    'Here’s what you might be looking forTransactionsAeon Big29 Aug, 13:17-RM 316.78Bio Lab Laboratories14 Mar, 08:30-RM 268.00CryptocurrencyBitcoin0.098279 BTCRM 46,059.31+10.2%',
  // Gate 117: the six question chips sit below the bubble, so it is the sentence alone.
  fallback:
    'I couldn’t find “zzz” in your transactions, holdings or help topics. I can answer these questions about your Monarch data:',
} as const

/** Figma `1266:14412`'s typed question, with Decision 75's "I" fixed. */
export const STEWARD_INVEST_QUESTION = 'I just received a bonus of 15,000. Where should I invest it?'

export const STEWARD_STATES: WalkState[] = [
  stewardState('steward', []),
  stewardState('steward-spending', [settled(stewardChip('Am I spending more than last month?'), STEWARD_ANSWERS.spending)]),
  stewardState('steward-reduce', [
    stewardChip('Am I spending more than last month?'),
    settled(stewardChip('How do I reduce this?'), STEWARD_ANSWERS.reduce),
  ]),
  stewardState('steward-week', [settled(stewardChip('Where did most of my money go this week?'), STEWARD_ANSWERS.week)]),
  stewardState('steward-budgets', [settled(stewardChip('How is my budget looking so far?'), STEWARD_ANSWERS.budgets)]),
  stewardState('steward-goals', [settled(stewardChip('Will I reach my savings goal at this rate?'), STEWARD_ANSWERS.goals)]),
  stewardState('steward-extra', [
    stewardChip('What happens if I increase my monthly savings?'),
    settled(stewardChip('+RM 100.00 a month'), STEWARD_ANSWERS.extra),
  ]),
  stewardState('steward-refusal', stewardTyped(STEWARD_INVEST_QUESTION, STEWARD_ANSWERS.refusal)),
  stewardState('steward-refusal-end', [
    ...stewardTyped(STEWARD_INVEST_QUESTION, STEWARD_ANSWERS.refusal),
    {
      control: '.mvp-steward .mn-sheet__content',
      controlName: 'Monarch Steward',
      action: 'scrollToEnd',
      settlesOn: '.mvp-steward__adviser',
      settlesText: 'For personal investment advice, speak to a licensed adviser.',
    },
  ]),
  stewardState('steward-search', stewardTyped('Bi', STEWARD_ANSWERS.search)),
  stewardState('steward-fallback', stewardTyped('zzz', STEWARD_ANSWERS.fallback)),
]

/**
 * GATE 120 — FLOW 12, THE WELCOME'S STEPS. `/welcome` itself is a derived route
 * (its first screen); every later step is reached through the app's own buttons:
 * "Sign Up", then each step's "Next". The steps are NOT dialogs — they are the
 * screen — so each state declares `opens: []` and settles on the welcome's root,
 * which is on every step (the Gate 50-A full-screen case; `settlesOn` is
 * checked after the opening click AND at capture).
 *
 * THE FLAG IS SET FOR THESE TOO (`ONBOARDED_STORAGE_STATE`): `/welcome` renders
 * whether or not the device is done, so no state needs the first-run guard.
 *
 * NO STATE CHANGES THE THEME. The appearance step's tiles show the stored
 * choice: the light walk has none, so it photographs System selected (the
 * default, Decision 83 = P); the dark walk photographs Dark. A state that
 * clicked a tile would repaint the page in a theme its name does not say.
 */
const ONBOARDING_ROOT = '.mvp-onboarding'
const ONBOARDING_NEXT = '.mvp-onboarding__actions .mn-btn'

function onboardingStep(step: string, title: string): PrepareStep {
  return {
    control: ONBOARDING_NEXT,
    controlName: 'Next',
    action: 'click',
    settlesOn: `.mvp-onboarding[data-step="${step}"] h1`,
    settlesText: title,
  }
}

/** Sign Up's first step, then each Next in order, up to and including `steps`. */
const ONBOARDING_PATH: PrepareStep[] = [
  onboardingStep('scan', 'Scan Your IC'),
  {
    control: ONBOARDING_NEXT,
    controlName: 'Next',
    action: 'click',
    settlesOn: '.mvp-onboarding[data-step="sample"] h1',
    settlesText: 'Sample Photo of an IC',
  },
  {
    control: '.mvp-sample__shutter',
    controlName: 'Use the sample photo',
    action: 'click',
    settlesOn: '.mvp-onboarding[data-step="details"] h1',
    settlesText: 'Does everything look right?',
  },
  onboardingStep('contact', 'Add Your Contact Info'),
  onboardingStep('code', 'Verify Your Phone'),
]

function onboardingState(id: string, prepare: PrepareStep[]): WalkState {
  return {
    route: '/welcome',
    tab: null,
    overlay: {
      id,
      control: '.mvp-welcome__actions .mn-btn:has-text("Sign Up")',
      controlLabel: 'Sign Up',
      title: 'Sign Up',
      opens: [],
      settlesOn: ONBOARDING_ROOT,
      prepare: [
        // Sign Up lands on the country step; assert it before going further.
        {
          control: '.mvp-onboarding[data-step="country"] h1',
          controlName: 'Country of Residence',
          action: 'click',
          settlesOn: '.mvp-onboarding[data-step="country"] h1',
          settlesText: 'Country of Residence',
        },
        ...prepare,
      ],
    },
  }
}

/** The fixed demo code the code step prints (`onboardingSteps.ts`). */
const CODE_FIELD = '.mvp-onboarding .mn-code-input__input'

const CODE_ENTERED_WRONG: PrepareStep = {
  control: CODE_FIELD,
  controlName: 'Verify Your Phone',
  action: 'fill',
  value: '111111',
  settlesOn: '.mvp-onboarding .mn-code-input .mn-field-message',
  settlesText: "That isn't the demo code. Enter 482913.",
}

const CODE_ENTERED_RIGHT: PrepareStep = {
  control: CODE_FIELD,
  controlName: 'Verify Your Phone',
  action: 'fill',
  value: '482913',
  settlesOn: '.mvp-onboarding .mn-code-input .mn-field-message',
  settlesText: 'Demo code: 482913',
}

export const ONBOARDING_STATES: WalkState[] = [
  onboardingState('country', []),
  onboardingState('country-picker', [
    {
      control: '.mvp-onboarding .mn-select__input',
      controlName: 'Country',
      action: 'click',
      settlesOn: '.mn-option-list [role="option"]',
      settlesText: 'Malaysia',
    },
  ]),
  onboardingState('scan', ONBOARDING_PATH.slice(0, 1)),
  onboardingState('sample', ONBOARDING_PATH.slice(0, 2)),
  onboardingState('details', ONBOARDING_PATH.slice(0, 3)),
  onboardingState('contact', ONBOARDING_PATH.slice(0, 4)),
  onboardingState('code', ONBOARDING_PATH.slice(0, 5)),
  onboardingState('code-error', [...ONBOARDING_PATH, CODE_ENTERED_WRONG]),
  onboardingState('password', [
    ...ONBOARDING_PATH,
    CODE_ENTERED_RIGHT,
    onboardingStep('password', 'Create a Password'),
  ]),
  onboardingState('password-revealed', [
    ...ONBOARDING_PATH,
    CODE_ENTERED_RIGHT,
    onboardingStep('password', 'Create a Password'),
    {
      control: '.mn-field:has(input[name="password"]) .mn-field__action',
      controlName: 'Show password',
      action: 'click',
      settlesOn: '.mn-field:has(input[name="password"]) .mn-field__action[aria-pressed="true"]',
      settlesText: '',
    },
  ]),
  onboardingState('appearance', [
    ...ONBOARDING_PATH,
    CODE_ENTERED_RIGHT,
    onboardingStep('password', 'Create a Password'),
    onboardingStep('appearance', 'Choose How Monarch Looks'),
  ]),
]

/**
 * THE FULL WALK — every route, plus every NON-DEFAULT tab state of every route.
 *
 * The default state is deliberately expressed as `tab: null` rather than as the
 * default `TabState`, and that distinction is what protects the 28 baselines
 * committed at Gate 7: `stateSlug` gives it the unsuffixed name it already had,
 * and nothing clicks a control on the run that produces it.
 */
export const WALK: WalkState[] = [
  ...ROUTES.flatMap((route): WalkState[] => {
    const screen = TABBED_SCREENS.find((s) => s.route === route)
    const nonDefault = (screen?.tabs ?? []).filter((t) => t.id !== screen?.defaultTabId)
    return [
      { route, tab: null, overlay: null },
      ...nonDefault.map((tab): WalkState => ({ route, tab, overlay: null })),
    ]
  }),
  // APPENDED, NOT MULTIPLIED IN — see `OverlayState` above for why an overlay is
  // an enumerated entry rather than an axis.
  //
  // ⚠ THE ARITHMETIC THAT USED TO BE HERE IS GONE — GATE 81 DELETED IT RATHER
  // THAN CORRECTING IT FOR A SEVENTH TIME. It restated |WALK| as a sum of three
  // literal terms ("25 routes + 7 non-default tab states + 36 OVERLAY_STATES =
  // 68"), and NOTHING READ IT, because the three lists below are spread. So it
  // could only ever be right by someone remembering to retype it — and it was
  // found stale on arrival at Gates 71, 71-B, 74-B, 78 and 80-B, twice by more
  // than one term, against ONE gate that found it accurate. A comment that
  // restates a derived number is a liability: it is indistinguishable from a
  // checked fact and it rots silently.
  //
  // THE HARNESS ALREADY PRINTS ITS OWN DERIVATION, EVERY RUN, AND THAT IS THE
  // AUTHORITY. `section-headers.spec.ts` counts each term on its own predicate
  // — never one by subtraction, so three independent counts that add to
  // `WALK.length` are what show the terms do not overlap — and logs:
  //
  //   section-header sweep: N .mvp-section-header instance(s) checked across
  //   <N> walk state(s) = <N> route state(s) + <N> non-default tab state(s)
  //   over <N> tabbed screen(s) + <N> overlay state(s) [<N> + <N> + <N> = <N>;
  //   <N> route(s) in ROUTES] x <N> theme(s)
  //
  // `baselines.spec.ts` prints the same `WALK.length` against the viewport and
  // theme axes. READ EITHER RUN LOG rather than any number written here.
  //
  // To count the overlay entries alone without running anything, the anchored
  // command is the one that cannot over-count — a bare grep for an id also
  // matches the nested tab id that overlay states on a tab carry:
  //
  //   awk '/^export const OVERLAY_STATES/,/^]/' e2e/harness.ts |
  //     grep -c "^    overlay: {"
  //
  ...OVERLAY_STATES,
  // Gate 88 — reopened on stored data. See `STORE_STATES`.
  ...STORE_STATES,
  // Gate 103 — the high-risk alert, on stored recipients. Overlay states that
  // carry a store preset, so the section-header sweep counts them as overlays.
  ...RISK_ALERT_STATES,
  // Gate 106 — the first send's reference and note, on the review and both
  // detail-sheet bodies.
  ...PAYEE_DETAILS_STATES,
  ...ACADEMY_STATES,
  // Gate 116 — the Monarch Steward sheet, over Home. See `STEWARD_STATES`.
  ...STEWARD_STATES,
  // Gate 120 — Flow 12, the welcome's steps. See `ONBOARDING_STATES`.
  ...ONBOARDING_STATES,
]

/**
 * Baseline / test name for a walk state.
 *
 * `/finance/holding/wallet-marg` -> `finance-holding-wallet-marg`
 * `/` + Crypto tab               -> `index-crypto`
 * `/finance/holding/fd` + the reminder overlay
 *                                -> `finance-holding-fd-reminder`
 *
 * THE VIEWPORT IS PART OF THE NAME (Gate A). `index` + 375 -> `index-375`,
 * and with a tab, `index-crypto-375`. It is appended LAST so the Gate 9 state
 * name survives intact as a prefix.
 *
 * THE OVERLAY GOES BETWEEN THE TAB AND THE WIDTH, for the same reason: it
 * leaves every name minted before this gate untouched as a prefix, so the 84
 * committed baselines keep the filenames they already had.
 *
 * A BASELINE FILENAME IS SELF-DESCRIBING BY DESIGN. Reading
 * `index-crypto-430-dark-chromium-win32.png` tells you the route, the tab, the
 * width, the theme, the browser and the platform without opening a config. The
 * alternative — a width encoded only in a Playwright project name — pushes that
 * knowledge into a file the reader has to go and find.
 */
export function stateSlug(state: WalkState, viewport: Viewport): string {
  const base = state.route === '/' ? 'index' : state.route.replace(/^\//, '').replace(/\//g, '-')
  const withTab = state.tab ? `${base}-${state.tab.id}` : base
  // Gate 88: the store preset goes after the tab, for the overlay's reason — it
  // leaves every name minted before it untouched as a prefix.
  const withStore = state.store ? `${withTab}-${state.store.id}` : withTab
  const withOverlay = state.overlay ? `${withStore}-${state.overlay.id}` : withStore
  return `${withOverlay}-${viewport.width}`
}

/** Human-readable title for a walk state, used in test names. */
export function stateTitle(state: WalkState): string {
  const parts = [state.route]
  if (state.tab) parts.push(`[tab:${state.tab.id}]`)
  if (state.store) parts.push(`[store:${state.store.id}]`)
  if (state.overlay) parts.push(`[overlay:${state.overlay.id}]`)
  return parts.join(' ')
}

/* PINNED_NOW moved above OVERLAY_STATES at Gate 60 — see its declaration there. */

/**
 * Console lines that are the dev server talking, not the app failing.
 *
 * THIS LIST IS THE WHOLE ALLOWLIST. Anything else on `console.error` or
 * `console.warn` fails the route walk. Keep it this short — every entry added
 * here is a class of message the suite stops being able to see.
 */
export const CONSOLE_ALLOWLIST: RegExp[] = [
  // Vite's HMR client handshake, printed on every dev-mode page load.
  /^\[vite\] connecting\.\.\.$/,
  /^\[vite\] connected\.$/,
  // React's development-build nag. Not the app's, and not suppressible.
  /Download the React DevTools/i,
]

/**
 * Requests allowed to fail.
 *
 * `/favicon.ico` — index.html declares no icon, so Chromium asks for one and
 * the dev server 404s. Recorded rather than fixed: Gate 7 is infrastructure and
 * does not touch app files. This is a real (cosmetic) gap, logged as a finding.
 */
export const NETWORK_ALLOWLIST: RegExp[] = [/\/favicon\.ico$/]

export interface PageProblems {
  console: string[]
  network: string[]
}

/**
 * Attaches console + network recorders BEFORE any navigation.
 *
 * Order matters: a listener attached after `goto` misses module-evaluation
 * errors, which are the ones worth catching.
 */
export function watchForProblems(page: Page): PageProblems {
  const problems: PageProblems = { console: [], network: [] }

  page.on('console', (msg) => {
    const type = msg.type()
    if (type !== 'error' && type !== 'warning') return
    const text = msg.text()
    if (CONSOLE_ALLOWLIST.some((re) => re.test(text))) return
    problems.console.push(`[${type}] ${text}`)
  })

  // An uncaught exception never reaches console.error via CDP in every case,
  // so it is recorded separately and counted with the console failures.
  page.on('pageerror', (err) => {
    problems.console.push(`[pageerror] ${err.message}`)
  })

  page.on('requestfailed', (req) => {
    const url = req.url()
    if (NETWORK_ALLOWLIST.some((re) => re.test(url))) return
    problems.network.push(`FAILED ${req.method()} ${url} — ${req.failure()?.errorText}`)
  })

  page.on('response', (res) => {
    if (res.status() < 400) return
    const url = res.url()
    if (NETWORK_ALLOWLIST.some((re) => re.test(url))) return
    problems.network.push(`HTTP ${res.status()} ${url}`)
  })

  return problems
}

/**
 * The harness's own honesty check.
 *
 * If either of these is wrong, nothing measured in this run means anything —
 * the viewport or the DPR was overridden somewhere between the config and the
 * browser. Asserted per route rather than once, because `deviceScaleFactor` is
 * a context property and a spec that opens its own context can lose it.
 *
 * PARAMETERISED AT GATE A, AND STILL AN EXACT EQUALITY. The width was a
 * hardcoded 375, which made it the first hard blocker on a second viewport.
 * IT WAS NOT SOFTENED TO A RANGE OR A TOLERANCE, and it must never be: the
 * whole reason it is an exact literal is that a range would have accepted the
 * uncontrolled devicePixelRatio this guard was built to catch.
 *
 * THE EXPECTED WIDTH COMES FROM THE SAME OBJECT THAT SET THE VIEWPORT.
 * `visual.spec.ts` passes `viewport.width` from the very `viewport` it hands
 * to `test.use()`, in one closure — so the assertion and the setting cannot
 * disagree without someone editing one and not the other IN THE SAME
 * EXPRESSION. Callers that do not set a viewport get `DEFAULT_VIEWPORT.width`,
 * which is the same object `playwright.config.ts` imports for `use.viewport`.
 */
export async function assertHarnessIsHonest(
  page: Page,
  expectedWidth: number = DEFAULT_VIEWPORT.width,
): Promise<void> {
  const actual = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    dpr: window.devicePixelRatio,
  }))
  expect(
    actual,
    'harness guard: viewport/DPR were not applied — every measurement in this run is untrustworthy',
  ).toEqual({ clientWidth: expectedWidth, dpr: DEVICE_SCALE_FACTOR })
}

/**
 * THE CHECK ON THE PARSE.
 *
 * `TABBED_SCREENS` is read out of source text, which is fast and works at
 * collection time but cannot see a tab bar it did not think to look for. This
 * compares it against what the browser actually rendered: the ids, the labels
 * and the count of `[role="tab"]`, plus which one is selected on load.
 *
 * A tab bar added anywhere on a walked route — nested in a panel, renamed,
 * reordered — fails here. That is what makes the static parse safe to build the
 * test list from.
 *
 * The selection check is stated against the WALK STATE, not against the
 * default: on a `tab: null` state the app must have booted into the parsed
 * default, and on a tab state the clicked tab must be the one selected. Both
 * directions matter, so both are asserted rather than the check being skipped
 * once a click has happened.
 */
export async function assertTabEnumerationMatchesDom(
  page: Page,
  state: WalkState,
): Promise<void> {
  // A confirm that navigates is checked against where it LANDS (Gate 71).
  const { route, tab } = state.overlay?.confirm?.landsOn ?? state
  const rendered = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[role="tab"]')).map((el) => ({
      id: (el.id || '').replace(/^tab-/, ''),
      label: el.textContent ?? '',
      selected: el.getAttribute('aria-selected') === 'true',
    })),
  )

  const screen = TABBED_SCREENS.find((s) => s.route === route)
  const expected = screen?.tabs ?? []

  expect(
    rendered.map((t) => t.id),
    `${route}: the tab bar rendered in the browser disagrees with the list parsed from ` +
      `source. THE DERIVATION IS WHAT IS WRONG — re-derive it in e2e/harness.ts; do not ` +
      `hand-write the tab list.`,
  ).toEqual(expected.map((t) => t.id))

  expect(
    rendered.map((t) => t.label),
    `${route}: tab labels in the DOM disagree with the parsed labels`,
  ).toEqual(expected.map((t) => t.label))

  if (screen) {
    const shouldBeSelected = tab?.id ?? screen.defaultTabId
    expect(
      rendered.filter((t) => t.selected).map((t) => t.id),
      tab
        ? `${route}: exactly one tab must be selected, and it must be the activated "${shouldBeSelected}"`
        : `${route}: exactly one tab must be selected on load, and it must be the parsed default`,
    ).toEqual([shouldBeSelected])
  }
}

/**
 * WHERE THE POINTER IS PARKED BETWEEN INTERACTIONS — Gate 38B.
 *
 * (-1, -1). Outside the initial containing block on BOTH axes, so the hit test
 * has no target and `:hover` matches nothing at all.
 *
 * IT IS INERT BY CONSTRUCTION RATHER THAN BY LUCK, WHICH IS THE WHOLE REASON
 * FOR THE NEGATIVE COORDINATE. Any in-viewport park would have to be argued
 * against the layout of all 24 walk states at BOTH widths, and re-argued every
 * time a screen changed; a point off the top-left corner cannot be covered by
 * anything at any viewport size, so it needs no width plumbed in and there is
 * no second literal to drift out of step with `VIEWPORTS`.
 *
 * MEASURED BEFORE IT WAS CHOSEN, over all 24 walk states x 2 viewports x 2
 * themes = 96 states: `document.querySelectorAll(':hover')` returns EMPTY in
 * every one. The two rejected candidates are recorded because the obvious one
 * fails: (0, 0) is INSIDE the viewport and lands on real content in all 96 —
 * `.mn-status-bar` on the home and finance screens, `.mvp-coming-soon` on
 * /transfer, /more and /steward, and `.mn-blanket` on the two modal states. A
 * far-outside point (width+500, height+500) also reads empty, but it has to be
 * derived from the viewport, which is exactly the drift hazard above.
 */
const POINTER_PARK = { x: -1, y: -1 } as const

/**
 * Move the pointer off every element, so no hover state is captured.
 *
 * WHY THIS IS NEEDED AT ALL. Playwright's click leaves the virtual pointer
 * resting where it clicked, and it stays there for the rest of the test — so
 * every control this harness operates was being encoded into the baseline in
 * its hovered state. That is mouse position recorded as if it were app state,
 * and it is invisible in a screenshot right up until a DS release gives
 * `:hover` something to paint.
 *
 * IT IS NOT A DARK-THEME PROBLEM, THOUGH THE THEME TOGGLE IS THE MOST VISIBLE
 * CASE. Measured across all 96 states before the fix, THREE different residues
 * existed and only one of them came from the theme click:
 *
 *   `.mvp-shell__theme-switch button`  14 states, DARK only  (the theme toggle;
 *                                       deleted at Gate 87 — dark now comes from
 *                                       the stored preference, no click at all)
 *   `.mn-tab--selected`                 7 states, BOTH themes (activateTab)
 *   `.mn-blanket` / `.mvp-finance__row` 3 states, BOTH themes (openOverlay)
 *
 * So 10 of the 24 states carried stale hover in LIGHT as well, and a park that
 * ran only after the theme click would have cleared 14 of 34 affected
 * state/theme pairs while looking finished. That is why the park is called from
 * all three interaction sites and why `assertPointerIsParked` exists — the
 * assertion is what makes the coverage a measurement instead of a claim.
 *
 * NO SLEEP AND NO TIMER. A pointer move is dispatched synchronously by CDP and
 * the hover recomputation is part of the same hit test; the assertion below is
 * the settle signal, exactly as `aria-selected` is for a tab.
 */
export async function parkPointer(page: Page): Promise<void> {
  await page.mouse.move(POINTER_PARK.x, POINTER_PARK.y)
}

/**
 * THE ASSERTION, NOT THE ASSUMPTION.
 *
 * Runs before every capture. `:hover` matches the whole ancestor chain of the
 * hovered node, so `html` and `body` are permitted — they are what a pointer
 * resting over the page background alone would match, and neither carries a
 * hover rule anywhere in the loaded stylesheet set. ANYTHING ELSE means an
 * interaction left the pointer on a control and this state's baseline is about
 * to record it.
 *
 * Expressed with `querySelectorAll(':hover')` rather than by checking a
 * coordinate, because the question is not "where is the pointer" but "what does
 * the page think is hovered" — the second is what reaches the pixels, and it is
 * the one a future interaction site added without a park would break.
 *
 * No new dependency: the selector is CSS the browser already implements.
 */
export async function assertPointerIsParked(page: Page, where: string): Promise<void> {
  const hovered = await page.evaluate(() =>
    Array.from(document.querySelectorAll(':hover')).map((el) => {
      const cls = typeof el.className === 'string' ? el.className.trim() : ''
      return el.tagName.toLowerCase() + (cls ? `.${cls.split(/\s+/).join('.')}` : '')
    }),
  )

  expect(
    hovered.filter((sel) => sel !== 'html' && sel !== 'body'),
    `${where}: the pointer is resting on a control, so this state would capture a hover ` +
      `state as if it were app state. Every interaction site must call parkPointer() ` +
      `after it settles.`,
  ).toEqual([])
}

/**
 * Return the page to the top of the document — Gate 49.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * WHY AN OVERLAY STATE HAS TO DO THIS, AND WHY NO EARLIER ONE NEEDED TO.
 *
 * `openOverlay` clicks a real control, and Playwright SCROLLS A CONTROL INTO
 * VIEW before clicking it. Every overlay control up to Gate 48 sat above the
 * fold — three buttons in a fixed actions bar and one icon inside the search
 * field — so the page was still at scroll 0 when the baseline was taken, and
 * nothing had to say so.
 *
 * GATE 49’S CONTROL IS A LEDGER ROW, AND ONE OF THE TWO IS THE FOURTEENTH.
 * Measured across all seven overlay states at 375: six capture at `scrollY` 0
 * and `detail-linked` captured at **790**.
 *
 * THAT MATTERS BECAUSE THE CAPTURE IS `fullPage`. A `position: fixed` panel is
 * composited at the CURRENT scroll offset, so the sheet landed 790px down a
 * 2026-tall image with half the ledger undimmed above it — and, worse, the
 * baseline then depended on the rendered height of all thirteen rows above the
 * control. A row above changing height would move the sheet in a baseline that
 * has nothing to do with that row.
 *
 * IT IS A NO-OP FOR THE SIX, MEASURED RATHER THAN ASSERTED — all six already
 * read `scrollY` 0 before this existed, so this reset cannot move their
 * baselines and did not.
 * ─────────────────────────────────────────────────────────────────────────────
 * CALLED AT BOTH EXITS, for exactly the reason `parkPointer` is: a state with
 * no confirm step returns early. Nothing between the two calls can scroll the
 * window — every `prepare` and `confirm` control lives inside a fixed dialog —
 * but the second call costs nothing and removes the need to keep believing that.
 *
 * NOT A REPLACEMENT FOR SCROLLING THE APP. This scrolls the DOCUMENT, which is
 * the surface the overlay is drawn over. A sheet’s own internal scroll region
 * is untouched, and a future state that wants to capture one mid-scroll should
 * declare a `prepare` step rather than lean on this.
 */
async function resetPageScroll(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(
    await page.evaluate(() => window.scrollY),
    'the document would not return to the top, so this overlay’s fullPage capture ' +
      'would composite its fixed panel at an arbitrary offset',
  ).toBe(0)
}

/**
 * Every `<img>` in the frame has finished loading AND actually decoded to
 * something — Gate 51-B, item S.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * THE WAIT WAS ALREADY HERE, THREE TIMES, AND IT HAD TWO HOLES.
 *
 * `gotoRoute`, `activateTab` and `openOverlay`'s two exits each ran
 * `Array.from(document.images).every((img) => img.complete)` inline. Extracted
 * here so there is one definition rather than four copies, and then given the
 * two things the copies lacked:
 *
 * 1 · IT NEVER RAN AFTER THE `prepare` STEPS. `openOverlay` waited at its
 *     OPENING settle, which is before the prepare loop, and again only on the
 *     CONFIRM branch. So a prepare step that MOUNTS AN IMAGE was unwaited —
 *     and one does: `add-grid`'s `chooseFiles` stages a file whose thumbnail is
 *     an `<img>` on a fresh `blob:` url. Gate 51's first close attempt failed
 *     `add-grid` at 430-dark by 16,967 pixels and the artifacts were discarded,
 *     so it could not be diagnosed; a dead dev server is confirmed present in
 *     that window and explains it, but an undecoded thumbnail predicts the
 *     identical symptom and had never been excluded. It is excluded now by
 *     closing the hole rather than by arguing about it.
 *
 * 2 · `complete` IS TRUE FOR AN IMAGE THAT FAILED. It means "the load attempt
 *     finished", not "there is a picture". A 404, a dead dev server or a blob
 *     url revoked too early all satisfy it, and the capture then records an
 *     empty box — which is exactly what `view` 430-dark's 126,594-pixel failure
 *     in that same window looks like. `naturalWidth > 0` is the question that
 *     distinguishes them, and it is asserted rather than waited on so the
 *     failure NAMES the image instead of timing out 180 seconds later.
 * ─────────────────────────────────────────────────────────────────────────────
 * IT IS AN ASSERTION AND NOT A LONGER WAIT, deliberately — the Gate 17 rule. A
 * `waitForTimeout` here would be a tolerance wearing a fix's clothes.
 *
 * ONE HAZARD, STATED BECAUSE IT IS REACHABLE. A deliberately-broken image would
 * fail this. The app has exactly one — a captured PDF's card thumbnail, which
 * points an `<img>` at PDF bytes (reported at Gate 51, not fixed) — and NO WALK
 * STATE STAGES A PDF: the harness stages `receipt-capture.jpg` and nothing else.
 * If one ever does, this assertion is the thing that will say so, which is the
 * correct outcome rather than a reason to weaken it.
 */
async function settleImages(page: Page): Promise<void> {
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete))
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src || '(no src)'),
  )
  expect(
    broken,
    'an <img> finished loading but decoded to nothing, so this capture would record an ' +
      'empty box where a picture belongs. A dead dev server, a 404 or a revoked blob url ' +
      'all look like this',
  ).toEqual([])
}

/**
 * Navigate to a route in a given theme, with time pinned and fonts settled.
 *
 * THEME IS SET THROUGH THE APP'S OWN MECHANISM, not by writing `data-theme` on
 * <html> directly. `ThemeProvider` owns that attribute and rewrites it from
 * React state; a test that pokes the DOM would be verifying a state the app
 * does not think it is in. Since Gate 87 that mechanism is the STORED
 * preference (`theme/themePreference.ts`); until then it was a click on the
 * shell's theme switch, which Gate 87 moved into the Settings screen.
 */
/**
 * ─────────────────────────────────────────────────────────────────────────────
 * PIN THE EXTRACTION SEAM SO THE PROCESSING MOMENT IS A FACT, NOT A RACE.
 *
 * `src/data/extract.ts` reads `window.__monarchExtractReceipt` at CALL TIME and
 * falls back to its own stub. This installs an implementation that NEVER
 * SETTLES, before the app's first render, on every walk state.
 *
 * WHY IT MUST NEVER SETTLE. `[overlay:add-saving]` photographs the surface that
 * exists only WHILE extraction is outstanding. Against any implementation that
 * eventually answers — including this repo's own 900ms stub — the capture either
 * wins or loses depending on how busy the machine is. That is the timing
 * dependence this project refuses everywhere else; Gate 17 named a
 * `waitForTimeout` in this position "a tolerance wearing a fix's clothes".
 * A promise that cannot resolve makes the state permanent and the capture exact.
 *
 * IT IS INSTALLED FOR EVERY STATE, NOT JUST THAT ONE, AND THAT IS THE POINT.
 * The contract is "walk states never invoke a real engine" — Gate 50-B puts real
 * work behind this seam, and a per-state opt-in would mean the first state
 * someone forgot to annotate would silently start running it.
 *
 * NOTHING ELSE IN THE WALK CALLS IT, checked: extraction is reached only by
 * pressing Save in the bulk modal or choosing a file from the detail sheet, and
 * `[overlay:add-saving]` is the only state that does either. The other three
 * capture states photograph surfaces BEFORE extraction is requested.
 *
 * WHEN A GATE NEEDS THE POST-EXTRACTION STATE, this is what it changes — and it
 * should resolve to a FIXED value here rather than let the app's own stub run,
 * for the same determinism reason.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function installExtractionStub(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).__monarchExtractReceipt = () => new Promise(() => {})
  })
}

export async function gotoRoute(page: Page, route: string, theme: Theme): Promise<void> {
  // Must precede navigation — `TODAY` is evaluated when the module loads.
  await page.clock.setFixedTime(PINNED_NOW)

  await installExtractionStub(page)

  // GATE 87: DARK IS REACHED THROUGH THE STORED PREFERENCE, the path a returning
  // dark-mode tester takes — `index.html`'s pre-paint script reads it before the
  // body paints and `ThemeProvider` adopts it. Still the app's own mechanism,
  // never a write to `data-theme`; the assertion below is what proves it took.
  // It replaced a click on the shell's old theme switch, which Gate 87 moved
  // into Settings. The key is `THEME_STORAGE_KEY`, imported, not retyped.
  if (theme === 'dark') {
    await page.addInitScript(
      ([key, value]) => window.localStorage.setItem(key, value),
      [THEME_STORAGE_KEY, 'dark'] as const,
    )
  }

  await page.goto(route, { waitUntil: 'networkidle' })

  // GATE 85: THE APP RENDERS ONLY AFTER IT HAS READ ITS STORE, and it marks
  // that moment with `data-store` on #root (`persistence/store.ts`). Waiting
  // on the attribute, not on time: a fresh context's store is empty, so this
  // is one database open — and it never depends on a timer, which keeps
  // `reading-time.spec.ts`'s fake clock out of the happy path.
  await expect(page.locator('#root')).toHaveAttribute('data-store', /^(persist|memory|readonly)$/)

  await expect(page.locator('html')).toHaveAttribute(
    'data-theme',
    theme === 'dark' ? 'dark' : '',
  )

  // Poppins is loaded by src/main.tsx (@fontsource). Measuring or
  // screenshotting before the faces resolve reads the sans-serif fallback.
  await page.waitForFunction(() => document.fonts.status === 'loaded')

  // GATE 93 (R93-8): EVERY ROUTE'S IMAGES ARE DECODED BEFORE ANYTHING READS THE
  // PAGE. Until this gate `settleImages` ran only from `activateTab` and
  // `openOverlay`, so the route-only and store-only walk states were never
  // image-checked — and the dev server answers a missing image with the SPA's
  // own `200 text/html`, so `routes.spec.ts`'s ">= 400" check could not see one
  // either. Gate 51-B's record that it ran "at the end of `gotoRoute`" was wrong
  // from that gate on. Phase A measured this line inert over the whole suite.
  await settleImages(page)
}

/**
 * Activate a tab THROUGH ITS OWN CONTROL, and wait for the render to settle.
 *
 * NOT by setting React state and NOT by writing to the DOM. `selected` lives in
 * `useState` inside the screen; a test that pokes it verifies a state the app
 * may not think it is in — the same reasoning that makes `gotoRoute` reach dark
 * through the app's own stored preference (a click on the shell's theme toggle
 * until Gate 87) instead of writing `data-theme`.
 *
 * SETTLE DETECTION, and why each signal is trustworthy rather than a sleep:
 *
 *  1. `aria-selected="true"` on the clicked control. `Tab` renders that
 *     attribute from `isSelected={t.id === selectedId}`, i.e. straight off the
 *     state we are trying to reach — so the attribute flipping IS the proof
 *     that React committed the new state, not a proxy for it.
 *  2. Exactly one selected tab. Rules out a half-applied render.
 *  3. Every `<img>` complete. A freshly-mounted panel mounts new `Logo` and
 *     banner images; a measurement or screenshot taken before they decode reads
 *     an empty box. (`complete` is also true for a failed image, which is what
 *     we want — the route walk fails that separately, on the network recorder.)
 *  4. Fonts still loaded. Cheap, and a newly-mounted panel can pull a weight
 *     that had not been requested before.
 *
 * The click also avoids the one animation in this component: `Tabs` only calls
 * `scrollIntoView({ behavior: 'smooth' })` from `focusTab`, which is the
 * ArrowLeft/ArrowRight path. A click goes through `onClick` -> `onChange` only.
 */
export async function activateTab(page: Page, tab: TabState): Promise<void> {
  const control = page.locator(`[role="tab"][id="tab-${tab.id}"]`)

  await expect(control, `no tab control #tab-${tab.id} on this screen`).toHaveCount(1)
  await expect(
    control,
    `#tab-${tab.id} is already selected — this walk state is the default one, not a new state`,
  ).toHaveAttribute('aria-selected', 'false')
  await expect(control, `#tab-${tab.id} does not carry its parsed label`).toHaveText(tab.label)

  await control.click()

  await expect(control, `clicking #tab-${tab.id} did not select it`).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(
    page.locator('[role="tab"][aria-selected="true"]'),
    'exactly one tab must be selected after the click',
  ).toHaveCount(1)

  await settleImages(page)
  await page.waitForFunction(() => document.fonts.status === 'loaded')

  // Parked AFTER the settle assertions, never before. `aria-selected` is what
  // proves React committed the new state; the park is cleanup that follows it.
  await parkPointer(page)
}

/**
 * THE TWO DERIVATIONS OF "WHICH DIALOGS SHOULD BE OPEN" — one for the moment
 * after the opening click (`dialogsOnOpen`, used by `openOverlay`'s settle) and
 * one for the moment of capture (`expectedDialogs`, used by BOTH `openOverlay`'s
 * post-prepare check and `assertOverlayMatchesState`).
 *
 * They differ only for a state whose `prepare` steps open a second stack. Every
 * state that declares neither `opens` nor `dialogs` gets `[title]` from both,
 * which is why widening this restated nothing in `OVERLAY_STATES`.
 *
 * IT IS ONE FUNCTION AND NOT TWO AGREEING EXPRESSIONS, for the reason
 * `playwright.config.ts` IMPORTS `DEFAULT_VIEWPORT` rather than spelling 375:
 * two literals that agree today is the shape of every drift this project has
 * been bitten by, and these two call sites have already disagreed once. Gate 43
 * records it — `openOverlay` asserted the name via `toHaveAccessibleName` while
 * `assertOverlayMatchesState` read `.mn-modal__title`, so the open check passed
 * and the state check reported "(no title)" on the same correctly-named dialog.
 *
 * A CONFIRMED OVERLAY EXPECTS NONE. Its dialog is the ROUTE to the surface
 * rather than the surface itself — confirming closes it — so `confirm` wins over
 * `dialogs` and over `title`, unchanged from before this gate.
 */
export function dialogsOnOpen(overlay: OverlayState): string[] {
  return overlay.opens ?? [overlay.title]
}

export function expectedDialogs(overlay: OverlayState): string[] {
  if (overlay.confirm) return []
  return overlay.dialogs ?? dialogsOnOpen(overlay)
}

/**
 * EVERY `[role="dialog"]` IN THE PAGE, WITH ITS MODALITY AND ITS ACCESSIBLE NAME.
 *
 * THE NAME IS READ OFF THE ARIA WIRING, NOT OFF A COMPONENT'S CLASS NAME —
 * `aria-labelledby` -> that element's text, falling back to `aria-label`, which
 * is the same wiring `Modal.tsx` and `Sheet.tsx` use character-for-character. A
 * class-name read is what broke at Gate 43 when the first non-`Modal` overlay
 * arrived; the aria read is DS-agnostic and survives whatever component ships an
 * overlay next.
 *
 * `[role="dialog"]` AND NOT `[role="dialog"][aria-modal="true"]`, DELIBERATELY.
 * The modality is reported rather than filtered on, so a dialog that opened
 * NON-modally shows up as a mismatch instead of vanishing from the list and
 * reading as "nothing opened". Filtering here would make the two failures
 * indistinguishable.
 */
async function readOpenDialogs(
  page: Page,
): Promise<Array<{ ariaModal: string | null; title: string }>> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('[role="dialog"]')).map((el) => {
      const labelledBy = el.getAttribute('aria-labelledby')
      const labelledText = labelledBy ? document.getElementById(labelledBy)?.textContent : null
      return {
        ariaModal: el.getAttribute('aria-modal'),
        title: labelledText ?? el.getAttribute('aria-label') ?? '(no title)',
      }
    }),
  )
}

/** The shape `readOpenDialogs` must return for a given expectation. */
function dialogExpectation(titles: string[]): Array<{ ariaModal: string; title: string }> {
  return titles.map((title) => ({ ariaModal: 'true', title }))
}

/**
 * Open an overlay THROUGH ITS OWN CONTROL, and wait for it to settle.
 *
 * Deliberately the same shape as `activateTab` rather than a parallel
 * mechanism: assert the control is there and is the one named, assert the state
 * is NEW, click, then wait on a signal React renders straight off the state
 * being reached.
 *
 * SETTLE DETECTION, signal by signal:
 *
 *  1. NO DIALOG BEFORE THE CLICK. `Modal` returns `null` when `isOpen` is
 *     false, so an already-present dialog means this walk state is not the new
 *     state it claims to be — the overlay-open case of `activateTab`'s
 *     "already selected" guard.
 *  2 AND 3, WHICH ARE NOW ONE ASSERTION — widened at Gate 50-A. The open
 *     dialogs, read by accessible name in DOM order, must EQUAL what
 *     `expectedDialogs()` derives. That subsumes the two separate checks this
 *     contract used to list — "exactly one `[aria-modal="true"]`" and "its
 *     accessible name matches" — and keeps both of the properties they had:
 *
 *       · COUNT. A leaked overlay makes the list longer than declared; a
 *         missing one makes it shorter. Equality catches both at every arity,
 *         where the old `toHaveCount(1)` could only ever catch them at one.
 *       · IDENTITY. "An overlay opened" is still distinguished from "the RIGHT
 *         overlay opened", which is not decorative: the two preset-modal
 *         controls sit in the same bar and differ only by `mn-btn--primary` /
 *         `mn-btn--secondary`, so a swapped selector opens a real dialog and
 *         settles cleanly. A title mismatch is now a list mismatch.
 *
 *     Modality is asserted rather than filtered on, so a dialog that opened
 *     non-modally fails as a mismatch instead of disappearing from the list.
 *     `Modal` renders its portal only from `isOpen`, so a node existing IS
 *     proof React committed, not a proxy for it.
 *
 *     WHEN THE EXPECTATION IS EMPTY — a full-screen surface carrying no dialog
 *     — `settlesOn` is asserted present exactly once instead, because "no
 *     dialog is open" is also true of a blank screen.
 *  4. Every `<img>` complete, and fonts still loaded — same reasoning as
 *     `activateTab`. `Modal` mounts fresh content into a portal.
 *
 * `Blanket` and `Modal` carry no CSS transition or animation of their own
 * (measured: `Blanket.css` is four declarations, `Modal.css` none), so there is
 * nothing here to fast-forward and no timer is waited on.
 */
export async function openOverlay(page: Page, overlay: OverlayState): Promise<void> {
  const control = page.locator(overlay.control)
  const onOpen = dialogsOnOpen(overlay)
  const atCapture = expectedDialogs(overlay)

  /*
    A DECLARATION ERROR, RAISED BEFORE THE BROWSER IS TOUCHED. A state that
    expects no dialog and names no surface would pass on a blank screen — the
    exact failure `confirm.settlesOn` exists to prevent. Thrown rather than
    documented, because a comment saying "you must also set settlesOn" is a
    comment, and this is a rule.
  */
  if (onOpen.length === 0 && !overlay.settlesOn) {
    throw new Error(
      `overlay state "${overlay.id}" declares opens: [] but no settlesOn. A control that ` +
        `opens no dialog must name the surface it opens, or the settle assertion passes on ` +
        `a blank screen.`,
    )
  }
  if (atCapture.length === 0 && !overlay.confirm && !overlay.settlesOn) {
    throw new Error(
      `overlay state "${overlay.id}" declares dialogs: [] but no settlesOn. A state that ` +
        `expects no dialog must name the surface it exists to capture, or it passes on a ` +
        `blank screen.`,
    )
  }

  // GATE 60 — answer the extraction seam with this state's fixed value. After
  // navigation, before any click; see `OverlayState.extraction`.
  if (overlay.extraction) {
    await page.evaluate((value) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).__monarchExtractReceipt = async () => value
    }, overlay.extraction)
  }

  await expect(
    page.locator('[role="dialog"]'),
    `an overlay is already open before "${overlay.id}" was requested — this walk state is ` +
      `not the new state it claims to be`,
  ).toHaveCount(0)
  await expect(control, `no control matching "${overlay.control}" on this screen`).toHaveCount(1)
  /*
    ACCESSIBLE NAME, NOT TEXT CONTENT — corrected at Gate 43.

    This assertion read `toHaveText`, while the dialog check a few lines below
    it — the one the numbered contract's item 3 describes — already used
    `toHaveAccessibleName`. The inconsistency was invisible because all three
    overlay controls shipped before this gate were `Button`s whose visible
    label IS their accessible name, so text and name were the same string and
    either predicate passed.

    THE TRANSACTIONS FILTER CONTROL IS THE FIRST ICON-ONLY ONE. It renders a
    single `Icon` inside a button carrying `aria-label="Filter transactions"`,
    so its text content is the empty string and `toHaveText` could never match
    any label a state might declare. An icon-only affordance is a perfectly
    ordinary control; the assertion, not the control, was the thing that was
    wrong.

    THIS IS A CORRECTION, NOT A LOOSENING. For a text button the computed
    accessible name is that same visible text, so the three pre-existing states
    assert exactly what they asserted before — verified: they stayed green
    across the change. For an icon-only button it asserts the name a screen
    reader would announce, which is what "carries its declared label" was
    always meant to mean.

    THE CONFIRM BRANCH BELOW STILL USES `toHaveText`, DELIBERATELY. Every
    confirm control today is a text button, so the change would have no
    adopter there — the same reason `.mvp-column--outset` was proposed and not
    shipped. Change it when an icon-only confirm control actually exists.
  */
  await expect(
    control,
    `"${overlay.control}" does not carry its declared label — the selector is opening ` +
      `something other than the control this state names`,
  ).toHaveAccessibleName(overlay.controlLabel)

  await control.click()

  /*
    ONE EQUALITY, RETRIED. `expect.poll` supplies the auto-retry the old
    `toHaveCount` / `toHaveAccessibleName` pair had; the read itself is
    `readOpenDialogs`, the SAME read `assertOverlayMatchesState` makes, so the
    open check and the state check can no longer disagree about what a dialog
    is called. Gate 43 is the record of them doing exactly that.
  */
  await expect
    .poll(() => readOpenDialogs(page), {
      message:
        `clicking "${overlay.controlLabel}" did not leave exactly the dialogs "${overlay.id}" ` +
        `declares open at that moment (${JSON.stringify(onOpen)}). Too many means an overlay ` +
        `leaked or a second stack opened unbidden; too few means one did not open; a name ` +
        `mismatch means the control selector reaches a different overlay than this state ` +
        `declares.`,
    })
    .toEqual(dialogExpectation(onOpen))

  if (onOpen.length === 0 && overlay.settlesOn) {
    await expect(
      page.locator(overlay.settlesOn),
      `"${overlay.id}" opens no dialog, so its surface ("${overlay.settlesOn}") is the only ` +
        `thing proving anything opened at all — and it is not present exactly once`,
    ).toHaveCount(1)
  }

  await settleImages(page)
  await page.waitForFunction(() => document.fonts.status === 'loaded')

  // BOTH EXITS OF THIS FUNCTION PARK, and they are separate calls on purpose:
  // a state with no confirm step leaves the pointer on the opening control,
  // a state with one leaves it on the confirm button inside the modal. One
  // park at the end would miss the first; one at the top would be undone by
  // the confirm click.
  await parkPointer(page)
  await resetPageScroll(page)

  /*
    THE PREPARE STEPS. Each one locates a real control, asserts it carries the
    name the state declares, operates it the way a user would, and then asserts
    what the sheet did about it.

    THE POINTER IS PARKED AFTER EVERY STEP, not once at the end. A click leaves
    the pointer on the control it pressed, and `assertPointerIsParked` runs on
    every walk state — so a sequence that parked only at the end would still be
    correct at capture time, but a step that threw halfway would leave the
    hover residue Gate 38B exists to eliminate. Parking per step also keeps the
    invariant simple: nothing in this function ever leaves the pointer on a
    control.
  */
  for (const step of overlay.prepare ?? []) {
    const target = page.locator(step.control)
    await expect(
      target,
      `no control matching "${step.control}" inside the "${overlay.id}" dialog — ` +
        `this state's prepare sequence cannot run`,
    ).toHaveCount(1)
    await expect(
      target,
      `"${step.control}" does not carry its declared name — the selector is reaching a ` +
        `different control than this step names`,
    ).toHaveAccessibleName(step.controlName)

    if (step.action === 'fill') {
      // `fill` and not `type`: it replaces the field's whole value, which is
      // what a user editing a pre-filled amount does, and it fires the input
      // event React's onChange listens for.
      await target.fill(step.value ?? '')
    } else if (step.action === 'chooseFiles') {
      if (!step.value) {
        throw new Error(
          `prepare step "${step.controlName}" declares chooseFiles but no value — ` +
            `there is no file to hand to the picker.`,
        )
      }
      /*
        THE LISTENER IS ARMED BEFORE THE CLICK, AND THAT ORDERING IS THE WHOLE
        MECHANISM. Chromium raises `filechooser` synchronously with the input's
        click; attaching the wait afterwards would race the event and hang until
        the test timed out. `Promise.all` is what guarantees the wait is already
        pending when the click lands.

        Playwright only INTERCEPTS the chooser when something is listening, so
        with this in place the OS dialog never opens — which matters beyond
        tidiness, because a real dialog is not in the page, cannot be dismissed
        by the harness, and would block the run.
      */
      const [chooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        target.click(),
      ])
      await chooser.setFiles(step.value)
    } else if (step.action === 'scrollToEnd') {
      // Gate 116 (R116-17). The DS Sheet's content region takes `role="group"`
      // and the sheet's name only while it overflows, so the name check above
      // already proved this is a region with something below its fold.
      const room = await target.evaluate((el) => el.scrollHeight - el.clientHeight)
      expect(
        room,
        `"${step.control}" has nothing to scroll, so "${overlay.id}" would capture it unscrolled`,
      ).toBeGreaterThan(0)
      await target.evaluate((el) => {
        el.scrollTop = el.scrollHeight
      })
      await expect
        .poll(() => target.evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop)), {
          message: `"${step.control}" did not stay scrolled to its end`,
        })
        .toBeLessThanOrEqual(1)
      await expect(
        page.locator(step.settlesOn),
        `scrolled to the end, "${step.settlesOn}" is not wholly in view`,
      ).toBeInViewport({ ratio: 0.99 })
    } else {
      await target.click()
    }

    const settled = page.locator(step.settlesOn)
    await expect(
      settled,
      `"${step.controlName}" did not leave exactly one "${step.settlesOn}" on screen`,
    ).toHaveCount(1)
    await expect(
      settled,
      `operating "${step.controlName}" did not move the sheet to the state this step ` +
        `declares — the draft filter is not what the next step assumes`,
    ).toHaveText(step.settlesText)

    await parkPointer(page)
  }

  /*
    AND AGAIN AFTER THE PREPARE STEPS — the hole Gate 51-B's item S closed. The
    settle above runs BEFORE this loop, so a step that mounts an image left it
    unwaited; `add-grid`'s `chooseFiles` stages exactly such a thumbnail. See
    `settleImages` for the measurement and for why it now also asserts the image
    decoded to something rather than merely finishing.

    UNCONDITIONAL, not `if (overlay.prepare)`. A state with no prepare steps
    settled its images moments ago and nothing since could have changed them, so
    the call is a no-op there — and an unconditional one cannot be forgotten by
    a future state that adds its first step.
  */
  await settleImages(page)

  /*
    THE DOCUMENT MUST STILL BE AT THE TOP AFTER THE PREPARE STEPS — ASSERTED,
    NOT RESET. Added at Gate 51.

    `resetPageScroll` above runs BEFORE the prepare steps, and this function's
    own note claimed nothing after it could scroll the window "because every
    prepare control lives inside a fixed dialog". Gate 51 proved that false:
    pressing a button inside the receipt viewer re-rendered its host, the DS
    `Modal`'s effect (deps `[isOpen, onClose]`) re-ran on a fresh `onClose`,
    and its cleanup focused the element that opened it — a card far down the
    page — which scrolled the document behind the modal. The first mint of
    `view-unlinked` and `view-delete` recorded exactly that.

    AN ASSERTION AND NOT A SECOND RESET, deliberately. A reset here would have
    minted a clean baseline over an app that jumps the page behind its modal;
    this fails instead, naming the offset, so the defect is fixed in the app.
  */
  const scrolled = await page.evaluate(() => window.scrollY)
  expect(
    scrolled,
    `after "${overlay.id}"'s prepare steps the document is scrolled to ${scrolled}px. Nothing ` +
      `inside a fixed dialog should move the page behind it — look for focus being restored ` +
      `to an element under the overlay (an unstable onClose re-running a Modal/Sheet effect).`,
  ).toBe(0)

  if (!overlay.confirm) {
    /*
      THE AT-CAPTURE INVARIANT, AND IT HAS TO BE HERE RATHER THAN ONLY IN
      `assertOverlayMatchesState`.

      That function is called by `routes.spec.ts` and by NOTHING ELSE — checked,
      not assumed. `visual.spec.ts` reaches a state through `gotoState`, which
      does not call it. So for a state whose `prepare` steps open a SECOND stack,
      the settle above (which asserts `dialogsOnOpen`) is the last dialog check
      the screenshot path would make, and the second stack would go unasserted at
      the exact moment it is photographed.

      Skipped for a confirmed state because its own branch below asserts the
      dialog GONE and its surface present — a stronger pair, and asserting an
      empty list here would run before the confirm click that empties it.
    */
    await expect
      .poll(() => readOpenDialogs(page), {
        message:
          `after "${overlay.id}" settled and ran its prepare steps, the open dialogs are not ` +
          `what it declares for capture (${JSON.stringify(atCapture)}). A longer list is a ` +
          `leaked overlay; a shorter one is a stack that did not open or closed early.`,
      })
      .toEqual(dialogExpectation(atCapture))

    if (atCapture.length === 0 && overlay.settlesOn) {
      await expect(
        page.locator(overlay.settlesOn),
        `"${overlay.id}" captures no dialog, so its surface ("${overlay.settlesOn}") is the ` +
          `only thing proving anything is on screen — and it is not present exactly once`,
      ).toHaveCount(1)
    }
    return
  }

  // THE CONFIRM STEP. Same discipline as the open: the control is asserted to
  // exist and to carry its declared label BEFORE it is clicked, so a selector
  // that drifts onto a different button fails loudly rather than confirming
  // something else. The modal footer holds exactly one primary button.
  const confirm = page.locator(overlay.confirm.control)
  await expect(
    confirm,
    `no confirm control matching "${overlay.confirm.control}" inside the "${overlay.id}" dialog`,
  ).toHaveCount(1)
  await expect(
    confirm,
    `"${overlay.confirm.control}" does not carry its declared label — the selector is ` +
      `reaching a different control than this state names`,
  ).toHaveText(overlay.confirm.controlLabel)

  await confirm.click()

  // BOTH HALVES ARE ASSERTED, because "the toast appeared" and "the modal left"
  // are different failures and either one alone would still take a screenshot.
  await expect(
    page.locator('[role="dialog"]'),
    `confirming "${overlay.confirm.controlLabel}" left a dialog open — this state's ` +
      `baseline would record the modal on top of the surface it exists to capture`,
  ).toHaveCount(0)

  const settled = page.locator(overlay.confirm.settlesOn)
  await expect(
    settled,
    `confirming "${overlay.confirm.controlLabel}" did not leave exactly one ` +
      `"${overlay.confirm.settlesOn}" on screen`,
  ).toHaveCount(1)
  await expect(
    settled,
    `the surface that settled is not the one "${overlay.id}" declares`,
  ).toHaveText(overlay.confirm.settlesText)

  if (overlay.confirm.landsOn) {
    await expect
      .poll(() => new URL(page.url()).pathname, {
        message: `confirming "${overlay.confirm.controlLabel}" did not land on ${overlay.confirm.landsOn.route}`,
      })
      .toBe(overlay.confirm.landsOn.route)
  }

  await settleImages(page)
  await page.waitForFunction(() => document.fonts.status === 'loaded')

  await parkPointer(page)
  await resetPageScroll(page)
}

/**
 * THE CHECK ON THE DECLARATION, in the same style as
 * `assertTabEnumerationMatchesDom`.
 *
 * `OVERLAY_STATES` is hand-enumerated by ruling, so nothing derives it and
 * nothing can catch it drifting — except the DOM. Stated against the WALK
 * STATE and in BOTH directions, exactly as the tab-selection check is: a state
 * that declares an overlay must have exactly the dialogs it names open, and a
 * state that declares none must have NOTHING open.
 *
 * "EXACTLY THE DIALOGS IT NAMES" was "exactly that ONE" until Gate 50-A. The
 * arity moved; the invariant did not. See `expectedDialogs` for why a list
 * rather than a count, and why `>= 1` would have been the loosening this must
 * not make.
 *
 * The second direction is the one that earns its keep. A modal left open by an
 * earlier interaction, or one the app opens by itself on mount, would be
 * invisible to every other assertion in the suite and would quietly appear in a
 * baseline as though it belonged there.
 */
export async function assertOverlayMatchesState(page: Page, state: WalkState): Promise<void> {
  /*
    THE TITLE IS READ OFF THE ARIA WIRING, NOT OFF A COMPONENT'S CLASS NAME —
    corrected at Gate 43.

    This read `el.querySelector('.mn-modal__title')`, which is `Modal`'s
    internal class. Every overlay state that existed before this gate was a
    `Modal`, so the hardcoded class always matched and nothing revealed that
    the check was coupled to one component's markup. The Transactions filter
    is a `Sheet`, whose title is `.mn-sheet__title`, so the selector found
    nothing and the state reported "(no title)" while a correctly-named dialog
    was open on screen.

    `aria-labelledby` -> that element's text, falling back to `aria-label`, is
    the same wiring BOTH components already use — `Modal.tsx:110-120` and
    `Sheet.tsx` are character-for-character the same pattern — so this is
    DS-agnostic rather than a second class name bolted onto a growing list. It
    also agrees with what `openOverlay` asserts a few lines above
    (`toHaveAccessibleName`), which is what made the two disagree in the first
    place: the open check passed and this one failed on the same dialog.
  */
  const dialogs = await readOpenDialogs(page)

  /*
    THE EXPECTATION COMES FROM `expectedDialogs`, NOT FROM A SECOND READING OF
    THE SAME FIELDS — widened at Gate 50-A.

    A state with no overlay expects `[]`. A state WITH one expects exactly what
    it declares: `[title]` by default, its `dialogs` list if it names one, and
    `[]` if it confirms its dialog away.

    THE INVARIANT IS EQUALITY, AND THAT IS WHAT PRESERVES THE LEAK CHECK. The
    assertion this replaces was "exactly one, titled X", and its whole reason
    for existing was the second direction — a modal left open by an earlier
    interaction, or one the app opens on mount, is invisible to every other
    assertion in the suite and would quietly appear in a baseline as though it
    belonged. Equality against a NAMED LIST keeps that at every arity: a leak
    lengthens the list, a failure to open shortens it, and a wrong overlay
    renames an entry. Relaxing to a count — even `>= 1`, which is what admitting
    two stacks naively looks like — would have thrown the leak check away,
    because `>= 1` cannot tell two intended stacks from one stack plus a leak.
  */
  const expected = state.overlay ? expectedDialogs(state.overlay) : []

  expect(
    dialogs,
    !state.overlay
      ? `${stateTitle(state)}: this state declares NO overlay, so no [role="dialog"] may be ` +
          `open. Something opened one — an earlier interaction that did not dismiss, or the ` +
          `app opening it on mount. Either way this state's baseline would record it.`
      : expected.length > 0
        ? `${stateTitle(state)}: exactly these dialogs must be open, by accessible name and ` +
            `in DOM order: ${JSON.stringify(expected)}. A longer list is a leaked overlay; a ` +
            `shorter one is an overlay that did not open; a renamed entry is the wrong overlay.`
        : state.overlay.confirm
          ? `${stateTitle(state)}: this state confirms its dialog away, so no [role="dialog"] ` +
              `may remain. One is still open, so the confirm step did not close it and this ` +
              `state's baseline would record the modal instead of the surface.`
          : `${stateTitle(state)}: this state declares dialogs: [], so its surface carries no ` +
              `[role="dialog"] at all. One is open, so the baseline would record an overlay ` +
              `this state says is not there.`,
  ).toEqual(dialogExpectation(expected))

  /*
    THE SECOND DIRECTION FOR EVERY STATE THAT EXPECTS NO DIALOG. Without it, a
    confirm that silently produced nothing — or a full-screen surface that never
    mounted — satisfies the empty-list check above and mints a baseline of a
    bare screen.

    `confirm.settlesOn` and the top-level `settlesOn` are the same assertion for
    the two ways of arriving at no dialog: one closed, one never was.
  */
  const surface = state.overlay?.confirm?.settlesOn ?? state.overlay?.settlesOn
  if (surface) {
    await expect(
      page.locator(surface),
      `${stateTitle(state)}: the surface this state exists to capture ` +
        `("${surface}") is not present exactly once`,
    ).toHaveCount(1)
  }
}

/**
 * `gotoRoute` plus the tab activation and the overlay, for a state out of
 * `WALK`.
 *
 * A `tab: null, overlay: null` state is byte-for-byte the Gate 7 path:
 * navigate, set theme, done. Nothing is clicked, so the baselines minted before
 * those axes existed are produced by the same sequence that produced them.
 *
 * ORDER IS NOT ARBITRARY. The overlay is opened LAST because its control is
 * rendered by the screen — and on a tabbed screen, by the panel the tab
 * selects. Opening before the tab settles would click into the outgoing panel.
 */
export async function gotoState(page: Page, state: WalkState, theme: Theme): Promise<void> {
  // BEFORE navigating: the preset is written inside the database's first open,
  // which only an init script can win. See `installStorePreset`.
  if (state.store) await installStorePreset(page, state.store)
  await gotoRoute(page, state.route, theme)
  // A preset that left the store unusable would photograph memory-mode data
  // under the right name; `persist` rules that out. (A preset that QUARANTINED
  // would boot the seed in `persist` — `empty-states.spec.ts` pins the
  // first-paint counts, which is what catches that.)
  if (state.store) await expect(page.locator('#root')).toHaveAttribute('data-store', 'persist')
  if (state.tab) await activateTab(page, state.tab)
  if (state.overlay) await openOverlay(page, state.overlay)

  // THE ASSERTION, NOT THE ASSUMPTION. Every interaction site above parks the
  // pointer itself; this is the check that they all actually did, and it is
  // the thing that fails when a future interaction site is added without one.
  // Stated here rather than in visual.spec.ts so it also covers routes.spec.ts
  // and section-headers.spec.ts, which read computed styles a hover can move.
  await assertPointerIsParked(page, stateTitle(state))
}

/**
 * Finish every animation before reading a transitioned property.
 *
 * The try/catch is load-bearing: an infinite animation throws on `.finish()`
 * and would abort the rest of the loop.
 */
export async function finishAnimations(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.getAnimations().forEach((a) => {
      try {
        a.finish()
      } catch {
        /*
          AN INFINITE ANIMATION CANNOT FINISH — SO IT IS PINNED, NOT SKIPPED.
          Corrected at Gate 50.

          This branch used to be empty, with the comment "skip, do not abort".
          That was correct as long as nothing in the app animated forever, and
          `.mn-loader` — the processing spinner, and the ONLY CSS animation in
          either repo (grep: one match in the DS, zero in MVP `src/`) — is
          exactly that: `animation: loader-spin 0.8s linear infinite`. Skipped,
          its rotation at capture is whatever the wall clock happened to be, and
          the baseline differs every run.

          `pause()` THEN `currentTime = 0` PINS IT TO ITS OWN FIRST FRAME. That
          is a real render of a real state, not a doctored one — the same
          discipline as finishing a transition rather than widening a tolerance
          to absorb it. Pausing without setting the time would pin it to an
          arbitrary frame instead, which is the same non-determinism one step
          later.

          PROVABLY INERT FOR EVERY BASELINE THAT EXISTED BEFORE GATE 50, because
          this branch could only ever be reached by an infinite animation and
          the app had none until `Loader` was first used here. The 112 committed
          baselines were verified byte-identical across this change.

          The `try` is still needed on the pin itself: `currentTime` throws on an
          animation with no active timeline.
        */
        try {
          a.pause()
          a.currentTime = 0
        } catch {
          /* nothing further can be done for this animation; do not abort */
        }
      }
    })
  })
}

/* ═════════════════════════════════════════════════════════════════════════
   GATE 125 — FORCING "INSTALLED" (standalone) MODE, AND A REAL TOP INSET
   ═════════════════════════════════════════════════════════════════════════

   CHROMIUM 151 CANNOT EMULATE `display-mode` THROUGH CDP (Gate 44, re-measured
   at Gate 125 Phase A: `Emulation.setEmulatedMedia` accepts the feature and
   `matchMedia('(display-mode: standalone)')` still reports false). So installed
   mode is FORCED, the Gate 125 Phase A way:
     1. before any app script, `matchMedia` answers true for
        `(display-mode: standalone)` and false for `(display-mode: browser)`, so
        `useStatusBarColor` runs as it would installed;
     2. any CSS `@media` rule naming `display-mode: standalone` is rewritten to
        `all` (and `display-mode: browser` to `not all`), on load and whenever a
        stylesheet changes. The app ships none since Gate 125; the rewrite stays
        so a future standalone rule is exercised rather than silently skipped.
   THE TOP INSET IS THE REAL `env()`: CDP `Emulation.setSafeAreaInsetsOverride`
   works in Chromium 151 — a probe padded by `env(safe-area-inset-top)` reads it.

   IT IS A STAND-IN, NOT THE PLATFORM, SO IT PROVES ITSELF ON EVERY USE. Call
   `forceStandalone` before the first navigation; it returns `prove`, which a
   test calls after every navigation. `prove` asserts the three effects only a
   working stand-in produces: `matchMedia` reports standalone, the app WROTE the
   `theme-color` meta (counted by a MutationObserver — a value comparison could
   not see a write of `#0358cc`, which is the static value and the welcome's
   brand colour alike), and `env(safe-area-inset-top)` reads the inset asked for.
*/
export async function forceStandalone(page: Page, inset: number): Promise<() => Promise<void>> {
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window)
    window.matchMedia = (q: string) => {
      if (/display-mode:\s*standalone/.test(q)) return real('all')
      if (/display-mode:\s*browser/.test(q)) return real('not all')
      return real(q)
    }
    const walk = (rules: CSSRuleList) => {
      for (const r of Array.from(rules)) {
        if (r instanceof CSSMediaRule) {
          const t = r.media.mediaText
          if (/display-mode:\s*standalone/.test(t)) r.media.mediaText = 'all'
          else if (/display-mode:\s*browser/.test(t)) r.media.mediaText = 'not all'
          walk(r.cssRules)
        } else if ((r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules)
      }
    }
    const rewrite = () => {
      for (const s of Array.from(document.styleSheets)) {
        let rules: CSSRuleList
        try {
          rules = s.cssRules
        } catch {
          continue
        }
        walk(rules)
      }
    }
    const w = window as unknown as { __themeColorWrites: number }
    w.__themeColorWrites = 0
    const watchMeta = () => {
      const meta = document.querySelector('meta[name="theme-color"]')
      if (!meta) return false
      new MutationObserver((records) => {
        w.__themeColorWrites += records.length
      }).observe(meta, { attributes: true, attributeFilter: ['content'] })
      return true
    }
    if (!watchMeta()) document.addEventListener('DOMContentLoaded', watchMeta, { once: true })
    new MutationObserver(rewrite).observe(document, { subtree: true, childList: true, characterData: true })
    document.addEventListener('DOMContentLoaded', rewrite)
  })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setSafeAreaInsetsOverride' as never, { insets: { top: inset, topMax: inset } } as never)

  return async () => {
    expect(
      await page.evaluate(() => matchMedia('(display-mode: standalone)').matches),
      'the stand-in reports standalone',
    ).toBe(true)
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __themeColorWrites: number }).__themeColorWrites), {
        message: 'useStatusBarColor wrote the theme-color meta (a standalone-only effect)',
      })
      .toBeGreaterThan(0)
    expect(await topInset(page), 'env(safe-area-inset-top) reads the inset asked for').toBe(inset)
  }
}

/** `env(safe-area-inset-top)` as the page resolves it, read off a probe element. */
export async function topInset(page: Page): Promise<number> {
  return page.evaluate(() => {
    const probe = document.createElement('div')
    probe.style.cssText = 'position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden'
    document.body.appendChild(probe)
    const v = parseFloat(getComputedStyle(probe).paddingTop)
    probe.remove()
    return v
  })
}

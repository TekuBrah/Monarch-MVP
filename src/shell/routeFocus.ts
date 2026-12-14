import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ROUTE-CHANGE FOCUS — Gate 123 (Decision 63; R123-1 … R123-11).
 *
 * A single-page app swaps the screen under a focused control without the browser
 * noticing, so focus falls to `<body>` (the tapped control is unmounted) or stays
 * on a shell control that no longer means anything (the nav bar, the FAB). This
 * hook, called once by `AppShell` (R123-10), moves it after a USER-INITIATED
 * change of PATHNAME:
 *
 *  - FORWARD (a PUSH or a REPLACE): scroll to the top, then focus the new
 *    screen's page heading, `main h1[tabindex="-1"]` (R123-2, R123-11). Every
 *    route renders exactly one: the DS header title opted in through
 *    `titleAs="h1"` / `headingTarget`, or the screen's own.
 *  - BACK (a POP to a lower history index): focus the control that started the
 *    forward navigation out of that entry, found again by its position among the
 *    screen's focusable controls and its accessible name; else the heading. The
 *    browser's own scroll restoration is left alone (R123-6, R123-11).
 *  - FORWARD POP (a higher index — the browser's Forward): the heading.
 *
 * WHAT IT NEVER DOES (R123-7). Nothing moves until the user has acted in this page
 * load — a pointer, a key or a click; a click counts because TalkBack activates
 * with a synthesised click that may carry no pointer event. So a first load, a
 * reload, a deep link, the guard's replace to /welcome and an unknown-id redirect
 * on a deep link all keep the platform's own focus: a screen reader starts at the
 * top. A change that keeps the pathname (a tab, the Steward sheet, the review /
 * alert / fee entries, onboarding and new-recipient steps, in-view pickers) is
 * left to the systems that own it.
 *
 * WHO WINS (R123-4). If, after the commit, focus is inside an open modal dialog
 * (`[aria-modal="true"]`), that dialog placed it on purpose — "View transaction"
 * opens the detail sheet from location state — and it stays. This effect runs
 * after the new screen's own mount effects (a parent's effects run after its
 * children's) and after a closing sheet's restore (a cleanup runs before any
 * create), so the dialog test is the only one it needs. R123-4's second half,
 * "focus already inside <main>", is NOT implemented: no screen places focus on
 * mount after a path change, so it would be code no test can reach.
 *
 * MEMORY ONLY. The recorded trigger lives in this module, keyed by React
 * Router's `history.state.idx` (a same-path replace — a screen writing its tab
 * into its own entry — keeps the index where it would change the key). A reload
 * forgets it, and Back then focuses the heading.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** What the hook moves focus to on a forward navigation. */
export const PAGE_HEADING_SELECTOR = 'main h1[tabindex="-1"]'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [role="tab"], [role="option"]'

/** Has the user touched the page yet, in this page load? */
let acted = false

/**
 * Whether the user has acted in this page load. A screen that moves focus on a
 * same-path step change (the new-recipient steps, R123-5) asks this too, so a
 * reload that redirects a step moves nothing (R123-7).
 */
export function hasUserActed(): boolean {
  return acted
}

interface Trigger {
  /** Position among `<main>`'s focusable controls when it acted. */
  index: number
  /** Its accessible name, so a moved list can still be searched. */
  name: string
}

/** The control that last acted on each history entry, by history index. */
const triggers = new Map<number, Trigger>()

/** React Router's own index of the current entry; a same-path replace keeps it. */
function historyIndex(): number {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx
  return typeof idx === 'number' ? idx : -1
}

function nameOf(el: Element): string {
  return (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
}

function focusables(main: Element): HTMLElement[] {
  return Array.from(main.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0,
  )
}

/** The control a Back should return to, if it can be found again. */
function findTrigger(main: Element, trigger: Trigger): HTMLElement | undefined {
  const list = focusables(main)
  const atIndex = list[trigger.index]
  if (atIndex && nameOf(atIndex) === trigger.name) return atIndex
  const byName = list.filter((el) => nameOf(el) === trigger.name)
  return byName.length === 1 ? byName[0] : undefined
}

export function useRouteFocus(): void {
  const location = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef<string | null>(null)
  const previousIndex = useRef(-1)

  useEffect(() => {
    const onAct = () => {
      acted = true
    }
    // Recorded on every click and focus inside <main>, against the entry that is
    // current when it happens — so the last control used on a screen is what a
    // Back to that screen returns to.
    const record = (event: Event) => {
      const main = document.querySelector('main.mvp-shell__main')
      const target = event.target as Element | null
      if (!main || !target || !main.contains(target)) return
      const control = target.closest<HTMLElement>(FOCUSABLE)
      if (!control || !main.contains(control)) return
      const index = focusables(main).indexOf(control)
      if (index < 0) return
      triggers.set(historyIndex(), { index, name: nameOf(control) })
    }
    document.addEventListener('pointerdown', onAct, true)
    document.addEventListener('keydown', onAct, true)
    document.addEventListener('click', onAct, true)
    document.addEventListener('click', record, true)
    document.addEventListener('focusin', record, true)
    return () => {
      document.removeEventListener('pointerdown', onAct, true)
      document.removeEventListener('keydown', onAct, true)
      document.removeEventListener('click', onAct, true)
      document.removeEventListener('click', record, true)
      document.removeEventListener('focusin', record, true)
    }
  }, [])

  useEffect(() => {
    const previous = previousPath.current
    previousPath.current = location.pathname
    const fromIndex = previousIndex.current
    const index = historyIndex()
    previousIndex.current = index
    if (previous === null || previous === location.pathname) return
    if (!acted) return

    const active = document.activeElement
    if (active && active !== document.body && active.closest('[aria-modal="true"]')) return

    const main = document.querySelector<HTMLElement>('main.mvp-shell__main')
    if (!main) return

    if (navigationType === 'POP' && index < fromIndex) {
      const trigger = triggers.get(index)
      const found = trigger ? findTrigger(main, trigger) : undefined
      if (found) {
        // No `preventScroll`: the browser has restored the scroll position, and a
        // plain focus scrolls only if that left the control off screen.
        found.focus()
        return
      }
    } else if (navigationType !== 'POP') {
      window.scrollTo(0, 0)
    }

    main.querySelector<HTMLElement>(PAGE_HEADING_SELECTOR)?.focus({ preventScroll: true })
  }, [location.key, location.pathname, navigationType])
}

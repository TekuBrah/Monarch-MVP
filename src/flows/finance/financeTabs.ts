import type { Location, NavigateFunction } from 'react-router-dom'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE FINANCE TAB HANDOFF — Gate 69.
 *
 * The Finance tabs are in-screen `useState` and never reach the URL (Flow 7
 * B7). A drill-down that must return to a NON-default tab — the budget
 * drilldown's Back, which lands on Budget rather than Overview — hands the tab
 * id over in ROUTER LOCATION STATE, and `FinanceScreen`'s `useState`
 * initialiser reads it once, at mount. Nothing else about how tabs work
 * changes: the URL stays `/finance`, and switching tabs still writes nothing.
 *
 * VALIDATED, NOT TRUSTED. Location state is whatever a caller wrote (or the
 * browser restored from history), so an unknown id falls back to the caller's
 * default rather than selecting a tab that does not exist.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const FINANCE_TAB_STATE_KEY = 'financeTab'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * INTO A DRILL-DOWN AND BACK — Gate 123 (R123-6b, R123-6c).
 *
 * A tab that opens a drill-down WRITES ITSELF INTO ITS OWN HISTORY ENTRY FIRST
 * (replace, merged over the entry's state so its other keys — the Steward visit
 * number — stay), then pushes. Device Back or the header's Back then returns to
 * that entry, and `FinanceScreen`'s initialiser reads the tab back: the Gate 87
 * standard Settings and the Steward already follow. Before Gate 123 the Plans and
 * Budget tabs pushed without writing it, so Back landed on Overview.
 *
 * THE HEADER'S BACK GOES BACK (R123-6b). It used to PUSH a new `/finance` entry,
 * which grew history on every round trip and left nothing to return focus to.
 * Now it is `navigate(-1)` whenever there is an entry to return to, and only a
 * drill-down that is the app's FIRST entry (opened directly) replaces itself with
 * Finance on its own tab — the Settings / Academy pattern. It reads React
 * Router's history INDEX, not `location.key` (the Gate 116 lesson: a replace
 * gives an entry a new key, and the first entry is still the first).
 *
 * Both take the router's own `navigate` and `location`, so this file stays free of
 * React. The types are imported as types only.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function pushFromFinanceTab(
  navigate: NavigateFunction,
  location: Location,
  tab: string,
  to: string,
): void {
  const state = typeof location.state === 'object' && location.state !== null ? location.state : {}
  navigate(location.pathname, { replace: true, state: { ...state, [FINANCE_TAB_STATE_KEY]: tab } })
  navigate(to)
}

export function backToFinanceTab(navigate: NavigateFunction, tab: string): void {
  const index = (window.history.state as { idx?: unknown } | null)?.idx
  if (typeof index === 'number' && index > 0) navigate(-1)
  else navigate('/finance', { replace: true, state: { [FINANCE_TAB_STATE_KEY]: tab } })
}

/**
 * THE "BUDGET DELETED" NOTICE — Gate 71. Delete happens on the drilldown, which
 * then unmounts, so the toast has to be raised by the screen it lands on. The
 * delete navigation carries this flag beside the tab id; the Budget tab reads it
 * once, shows the toast, and REPLACES the location state without it, so a reload
 * or a Back/Forward onto that history entry cannot raise the toast a second time.
 */
export const BUDGET_DELETED_STATE_KEY = 'budgetDeleted'

/**
 * THE SAME ONE-SHOT FLAG FOR A DELETED GOAL. The goal drill-down unmounts as
 * it navigates, so the Plans tab is what raises the toast — exactly the split
 * the budget pair already makes, and for the same reason.
 */
export const GOAL_DELETED_STATE_KEY = 'goalDeleted'

export function goalDeletedNotice(state: unknown): boolean {
  return typeof state === 'object' && state !== null
    ? (state as Record<string, unknown>)[GOAL_DELETED_STATE_KEY] === true
    : false
}

export function budgetDeletedNotice(state: unknown): boolean {
  return typeof state === 'object' && state !== null
    ? (state as Record<string, unknown>)[BUDGET_DELETED_STATE_KEY] === true
    : false
}

export function requestedFinanceTab(state: unknown, tabIds: readonly string[]): string | null {
  if (typeof state !== 'object' || state === null) return null
  const requested = (state as Record<string, unknown>)[FINANCE_TAB_STATE_KEY]
  return typeof requested === 'string' && tabIds.includes(requested) ? requested : null
}

/**
 * OPEN ONE ROW'S DETAIL SHEET ON ARRIVAL — Gate 93 (R93-6, fork X11). The send
 * flow's success page hands the new row's id over beside the Transactions tab;
 * `TransactionsLedger` reads it ONCE, in its detail state's initialiser, and
 * then replaces the location state without it, so a reload or a Back/Forward
 * onto that entry does not reopen the sheet — the toasts' one-shot shape.
 */
export const OPEN_TRANSACTION_STATE_KEY = 'openTransactionId'

export function requestedTransactionId(state: unknown): string | null {
  if (typeof state !== 'object' || state === null) return null
  const requested = (state as Record<string, unknown>)[OPEN_TRANSACTION_STATE_KEY]
  return typeof requested === 'string' && requested !== '' ? requested : null
}

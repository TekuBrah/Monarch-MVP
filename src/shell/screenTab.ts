import { createContext, useContext, useEffect, useLayoutEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE TAB UNDER A SHELL OVERLAY — Gate 116 fix.
 *
 * The tabs are in-screen `useState` and never reach the URL, so a screen that
 * remounts reads its tab from its history entry. The screens that push a route
 * of their own write that tab first (`openSettings`, Gate 87). The Steward FAB
 * belongs to the SHELL, which cannot see a screen's state: so the screen reports
 * the tab in force here, as the history state that would restore it, and the
 * shell writes it into the entry UNDER the sheet before pushing. Back from a
 * Steward destination then lands on the tab the sheet was opened over.
 *
 * A screen with no tabs reports nothing, and the shell leaves its entry alone.
 *
 * A WRITTEN TAB IS KEPT IN STEP. An entry that names this screen's tab (the
 * shell wrote it, or Settings, a Send, a drill-down's Back) is rewritten when
 * the tab in force differs, so a later Back never brings back an older tab. It
 * replaces the entry: no new history entry, the same path. An entry that names
 * no tab is left alone — switching tabs still writes nothing there (Gate 69).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export interface ScreenTabHolder {
  current: Record<string, string> | null
}

export const ScreenTabContext = createContext<ScreenTabHolder | null>(null)

/**
 * Report this screen's tab to the shell, under the screen's own state key, and
 * keep that key in step in the current history entry if the entry has one.
 */
export function useScreenTab(stateKey: string, tabId: string): void {
  const holder = useContext(ScreenTabContext)
  const location = useLocation()
  const navigate = useNavigate()
  // Keyed on the location too: an older entry reached by Back, with the screen
  // still mounted, takes the tab the screen is showing.
  useEffect(() => {
    const state = location.state as Record<string, unknown> | null
    const written = state?.[stateKey]
    if (written === undefined || written === tabId) return
    const { pathname, search, hash } = location
    navigate({ pathname, search, hash }, { replace: true, state: { ...state, [stateKey]: tabId } })
  }, [location, navigate, stateKey, tabId])
  // A layout effect, so the holder is current before any click can be handled,
  // and a screen that unmounts clears it before the next one reports.
  useLayoutEffect(() => {
    if (!holder) return
    holder.current = { [stateKey]: tabId }
    return () => {
      holder.current = null
    }
  }, [holder, stateKey, tabId])
}

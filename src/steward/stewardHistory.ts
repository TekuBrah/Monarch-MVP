/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE STEWARD SHEET IS A HISTORY ENTRY — Decision 67 = J, R116-4 (Gate 116).
 *
 * The FAB pushes the SAME path with `{ steward: true }` added to whatever state
 * the entry already carries (the Gate 93 review-entry shape), so device Back,
 * ✕ and the scrim all close it by going back one entry, and nothing about the
 * screen underneath moves.
 *
 * A destination chosen inside the sheet REPLACES the sheet's entry, so Back
 * from there lands on the screen the sheet was opened over, never on a sheet.
 * When the destination is the route already underneath (the FAB shows on
 * `/finance` and `/academy`, and the Steward can open either), the route
 * element would not remount and its tab initialiser would never re-read the
 * requested tab. So a same-route destination carries a fresh `stewardVisit`
 * number, and the shell keys its outlet on it: a remount exactly when the
 * Steward asked for one, and no other time (R116-10).
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const STEWARD_STATE_KEY = 'steward'
export const STEWARD_VISIT_KEY = 'stewardVisit'

function record(state: unknown): Record<string, unknown> | null {
  return typeof state === 'object' && state !== null ? (state as Record<string, unknown>) : null
}

/** Whether this history entry is the open sheet. */
export function stewardIsOpen(state: unknown): boolean {
  return record(state)?.[STEWARD_STATE_KEY] === true
}

/** The entry's state with the sheet open on top. */
export function withStewardOpen(state: unknown): Record<string, unknown> {
  return { ...(record(state) ?? {}), [STEWARD_STATE_KEY]: true }
}

/** The outlet key: the visit number when the Steward asked for a remount. */
export function stewardVisit(state: unknown): string {
  const visit = record(state)?.[STEWARD_VISIT_KEY]
  return typeof visit === 'number' ? `visit-${visit}` : 'route'
}

let visits = 0
/** A destination's state, with a fresh visit number when it is the same route. */
export function stewardDestinationState(
  state: Record<string, unknown> | undefined,
  sameRoute: boolean,
): Record<string, unknown> | undefined {
  if (!sameRoute) return state
  visits += 1
  return { ...(state ?? {}), [STEWARD_VISIT_KEY]: visits }
}

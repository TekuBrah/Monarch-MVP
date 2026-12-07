/**
 * ─────────────────────────── THE WELCOME'S STEPS — Gate 120 ───────────────────────────
 *
 * Flow 12, Figma section `1266:14345`. One route, `/welcome`; every step is its
 * own history entry, carried in location state (R120-3, the R101-1 shape), so
 * device Back steps back through them.
 *
 * Pure data and pure functions only: the spec reads this module in Node.
 *
 * Decision 85 = U: no permissions screen (`_10` is not built), so the step bar
 * counts SIX steps where Figma's draws seven, and the appearance step's button
 * reads "Finish Setup". The camera step (`_04`) is a still sample scan
 * (Decision 87 = Y).
 */

export const WELCOME_PATH = '/welcome'

export const STEPS = [
  'welcome',
  'country',
  'scan',
  'sample',
  'details',
  'contact',
  'code',
  'password',
  'appearance',
] as const

export type StepId = (typeof STEPS)[number]

/** A view a step pushes on top of itself: the country list (the Gate 74-B pattern). */
export type SubView = 'country-picker'

/** The step bar's segment for each step after the welcome (Figma `_02`–`_09`). */
export const STEP_PROGRESS: Record<Exclude<StepId, 'welcome'>, number> = {
  country: 1,
  scan: 2,
  sample: 2,
  details: 2,
  contact: 3,
  code: 4,
  password: 5,
  appearance: 6,
}

/** The step bar's length (Decision 85 = U). */
export const TOTAL_STEPS = 6

/** The step after this one; `null` after the last. */
export function nextStep(step: StepId): StepId | null {
  const i = STEPS.indexOf(step)
  return i >= 0 && i < STEPS.length - 1 ? STEPS[i + 1] : null
}

/**
 * What the welcome's history entries carry.
 *
 * `onboardingStart` is the history index of the WELCOME entry. Finishing goes
 * back to it and replaces it with `/` (R120-3), so Back from Home never
 * re-enters the welcome.
 */
export interface WelcomeState {
  onboardingStep?: StepId
  onboardingStart?: number
  onboardingView?: SubView
}

const isStep = (v: unknown): v is StepId => (STEPS as readonly unknown[]).includes(v)

/** The step an entry shows. An entry with no (or an unknown) step is the welcome. */
export function stepOf(state: unknown): StepId {
  const s = (state as WelcomeState | null)?.onboardingStep
  return isStep(s) ? s : 'welcome'
}

export function viewOf(state: unknown): SubView | null {
  return (state as WelcomeState | null)?.onboardingView === 'country-picker' ? 'country-picker' : null
}

/**
 * React Router's own index for the current entry (`history.state.idx`). Back is
 * decided on this, never on `location.key` (Gate 116's lesson: a replaced entry
 * gets a new key).
 */
export function historyIndex(): number {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx
  return typeof idx === 'number' ? idx : 0
}

/** The welcome entry's index, from an entry's state; the current index when it is the welcome. */
export function startOf(state: unknown, currentIdx: number): number {
  const s = (state as WelcomeState | null)?.onboardingStart
  return typeof s === 'number' && s >= 0 && s <= currentIdx ? s : currentIdx
}

/**
 * How far back to go to reach the welcome entry: zero or negative. Finishing
 * from a step goes back this far, then replaces that entry with `/`.
 */
export function finishDelta(start: number, currentIdx: number): number {
  return Math.min(0, start - currentIdx)
}

// ── The demo code (R120-11) ──────────────────────────────────────────────────

/** Shown on the code step itself. Nothing is sent, so the screen says what to type. */
export const DEMO_CODE = '482913'
export const CODE_LENGTH = DEMO_CODE.length

export type CodeProblem = 'incomplete' | 'wrong' | null

/** Why this value is not the demo code, or `null` when it is. */
export function codeProblem(value: string): CodeProblem {
  if (value.length < CODE_LENGTH) return 'incomplete'
  return value === DEMO_CODE ? null : 'wrong'
}

// ── The demo password (R120-12) ──────────────────────────────────────────────

/**
 * A fixed demo value, shown masked and read-only. Never stored. Revealed, it
 * reads plainly as a demo value, never as a password someone might really use.
 */
export const DEMO_PASSWORD = 'monarch-demo'

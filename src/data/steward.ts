/**
 * ─────────────────────────────────────────────────────────────────────────────
 * FLOW 3 — MONARCH STEWARD (Gate 116). Figma section `1266:14407`.
 *
 * DATA ONLY: the question set, the keyword table and every fixed string the
 * Steward says. No React, no clock, no network — `derive.ts` holds the pure
 * derivations that turn the user's own records into figures, and the sheet
 * (`src/steward/`) composes them. Outside the seed fingerprint: nothing here is
 * stored, and editing a string resets no tester (Decision 66).
 *
 * THE LOCKED CONSTRAINT. No model, no backend, no API key, nothing that costs
 * per use. Every answer is a deterministic derivation over the user's data, or
 * fixed honest copy. Typed text is matched to the same questions by keywords
 * (Decision 64 = B); anything unmatched is searched across the user's own
 * records; if that finds nothing the Steward says which questions it can answer.
 *
 * NO "AI" IN ANY LABEL (Decision 68 = L), and NO INSTRUCTION in any answer
 * (Decision 70's condition): the Steward states figures and where they are in
 * the app. It never tells the user what they should do. `e2e/steward.spec.ts`
 * scans this module's strings and the rendered answers for instruction words.
 *
 * THE DRAWN TYPOS ARE FIXED HERE AND EACH IS A RECORDED DEVIATION (Decision 75):
 * "Am I spending more than last month?" (no space before "?"), "Where should I
 * invest it?", "but I can help", "Monarch Academy", "How do I reduce this?",
 * "View my transactions" (no full stop).
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** The answers the Steward can give. A typed question resolves to one of these
 *  or to none (then search, then the fallback). */
export type StewardIntent =
  | 'spending-vs-last-month'
  | 'week-top-category'
  | 'budget-status'
  | 'goal-on-track'
  | 'increase-savings'
  | 'reduce-spending'
  | 'investment-advice'

/** A question the Steward offers as a chip. Its `label` is also the sent bubble. */
export interface StewardQuestion {
  intent: StewardIntent
  label: string
}

export interface StewardQuestionGroup {
  id: 'overview' | 'planning'
  /** Figma `1266:14409`: "Want a quick overview?" / "Planning ahead?". */
  label: string
  /** The chip fill — `blue` binds `--mapped-surface-primary-tint`, `green`
   *  `--mapped-surface-success-tint` (DS v2.18.0, R115-T1). */
  tint: 'blue' | 'green'
  questions: StewardQuestion[]
}

/** The five drawn welcome chips, in Figma's order (Decision 75's fixes applied). */
export const STEWARD_QUESTION_GROUPS: StewardQuestionGroup[] = [
  {
    id: 'overview',
    label: 'Want a quick overview?',
    tint: 'blue',
    questions: [
      { intent: 'spending-vs-last-month', label: 'Am I spending more than last month?' },
      { intent: 'week-top-category', label: 'Where did most of my money go this week?' },
      { intent: 'budget-status', label: 'How is my budget looking so far?' },
    ],
  },
  {
    id: 'planning',
    label: 'Planning ahead?',
    tint: 'green',
    questions: [
      { intent: 'goal-on-track', label: 'Will I reach my savings goal at this rate?' },
      { intent: 'increase-savings', label: 'What happens if I increase my monthly savings?' },
    ],
  },
]

/** The drawn follow-up "How do I reduce this?" (Figma `1266:14410`, Decision 75). */
export const STEWARD_REDUCE_QUESTION: StewardQuestion = {
  intent: 'reduce-spending',
  label: 'How do I reduce this?',
}

/** The drawn follow-up that opens the Transactions tab. An action, not a question:
 *  it navigates and adds no bubble. Drawn "View my transactions." (Decision 75). */
export const STEWARD_VIEW_TRANSACTIONS = 'View my transactions'

/** Every question the Steward can answer, in the order the fallback lists them. */
export const STEWARD_QUESTIONS: StewardQuestion[] = [
  ...STEWARD_QUESTION_GROUPS.flatMap((g) => g.questions),
  STEWARD_REDUCE_QUESTION,
]

// ───────────────────────────────────────────────────────── the fixed copy

/** The sheet's title (Decision 68 = L). */
export const STEWARD_NAME = 'Monarch Steward'
/** The FAB's accessible name (Decision 68 = L). */
export const STEWARD_OPEN_LABEL = 'Open Monarch Steward'

/** Figma `1266:14409`, header/h4 and header/h5. */
export const STEWARD_GREETING = 'Hi, I’m your Steward'
export const STEWARD_SUBTITLE =
  'Your trusted guide to understanding and navigating your finances in Monarch.'
/** Decision 69 = N — one undrawn line under the subtitle. */
export const STEWARD_DISCLOSURE =
  'Steward answers from your Monarch data using fixed rules. It isn’t a person or an AI, and it doesn’t give financial advice.'

/** Decision 71 = S — the drawn "Ask me anything" is overridden; no mic. R116-16:
 *  Decision 71's words ("Ask about your spending, or search", 282px) clip in the
 *  267px composer at 375, so the first shorter wording that fits (242px) ships
 *  with the same meaning. `steward.spec.ts` B13 holds that it fits. */
export const STEWARD_PLACEHOLDER = 'Ask about spending, or search'
export const STEWARD_INPUT_LABEL = 'Message Monarch Steward'
export const STEWARD_SEND_LABEL = 'Send'
/** The thread's accessible name (`role="log"`). */
export const STEWARD_THREAD_LABEL = 'Conversation with Monarch Steward'

/** Figma `1266:14412` (Decision 75: "but I can help"). */
export const STEWARD_REFUSAL =
  'I can’t give personalized investment advice, but I can help you explore options based on your goals and current holdings.'
export const STEWARD_ALLOCATION_LABEL = 'Current Allocation:'
export const STEWARD_IDEAS_LABEL = 'Exploration ideas'
/** Decision 72 = U — the two rows about the user's own money. */
export const STEWARD_IDEA_EMERGENCY = {
  title: 'Increase emergency savings',
  subtitle: 'Increase financial safety net',
}
export const STEWARD_IDEA_ACADEMY = 'Learn more in Monarch Academy'
/** Decision 73 = X — a plain sentence, never a control. */
export const STEWARD_ADVISER_LINE =
  'For personal investment advice, speak to a licensed adviser.'
/** The Emergency Funds goal the first idea row opens (Decision 72). */
export const STEWARD_EMERGENCY_GOAL_ID = 'goal-emergency-funds'

/** Figma `1266:14411`. */
export const STEWARD_SEARCH_INTRO = 'Here’s what you might be looking for'
export const STEWARD_SEARCH_GROUPS = {
  transactions: 'Transactions',
  crypto: 'Cryptocurrency',
  stocks: 'Stocks',
  help: 'Help & Education',
} as const
/** The most results one search group shows. */
export const STEWARD_SEARCH_LIMIT = 5
/** A query shorter than this is never searched (one letter matches everything). */
export const STEWARD_SEARCH_MIN = 2

/** The honest fallback (Decision 64): what was not found, and what can be asked. */
export function stewardFallback(query: string): string {
  return `I couldn’t find “${query}” in your transactions, holdings or help topics. I can answer these questions about your Monarch data:`
}

/** Gate 117: the accessible name of each set of suggestion chips under a reply. */
export const STEWARD_SUGGESTIONS_LABEL = 'Suggested questions'

/** Under the budget answer and the reduce answer: the link to the Budget tab. */
export const STEWARD_BUDGETS_LINK = 'Open Budgets'

/** Q5: the extra monthly amounts offered as follow-up chips (R116-6). */
export const STEWARD_EXTRA_AMOUNTS = [100, 250, 500] as const
export const STEWARD_INCREASE_INTRO =
  'Pick an amount to see how long each goal would take. This is arithmetic on your goals, not a recommendation.'
export const STEWARD_ILLUSTRATION_NOTE =
  'An illustration of the arithmetic only, not a recommendation.'

// ─────────────────────────────────────────────────────── the keyword table

/**
 * Words reduced to one canonical token before the rules run. Case, punctuation
 * and simple plurals are removed first (`normaliseQuery` in `derive.ts`); this
 * table maps what remains. A word not listed is kept as written.
 */
export const STEWARD_SYNONYMS: Record<string, string> = {
  spent: 'spend',
  spending: 'spend',
  spends: 'spend',
  expense: 'spend',
  expenditure: 'spend',
  outgoing: 'spend',
  cost: 'spend',
  saving: 'save',
  saved: 'save',
  savings: 'save',
  investing: 'invest',
  investment: 'invest',
  invested: 'invest',
  etf: 'invest',
  portfolio: 'invest',
  bonus: 'invest',
  weekly: 'week',
  monthly: 'month',
  budgeting: 'budget',
  target: 'goal',
  goals: 'goal',
  reach: 'goal',
  raise: 'increase',
  boost: 'increase',
  extra: 'increase',
  cut: 'reduce',
  decrease: 'reduce',
  lower: 'reduce',
  versus: 'compare',
  vs: 'compare',
  than: 'compare',
}

/**
 * The rules, tried IN ORDER; the first whose `all` groups are each satisfied by
 * at least one token wins. Order matters and is part of the table:
 * investment first, so "where should I invest my savings" is never read as a
 * savings question; reduce before spending, so "reduce my spending" is not a
 * comparison; increase-savings before the goal rule.
 */
export interface StewardRule {
  intent: StewardIntent
  /** Every group must contribute a token. */
  all: string[][]
  /** No token from this list may appear. */
  none?: string[]
}

export const STEWARD_RULES: StewardRule[] = [
  { intent: 'investment-advice', all: [['invest']] },
  { intent: 'reduce-spending', all: [['reduce']], none: ['increase'] },
  { intent: 'increase-savings', all: [['increase', 'more', 'add'], ['save']] },
  { intent: 'goal-on-track', all: [['goal']] },
  { intent: 'budget-status', all: [['budget']] },
  { intent: 'week-top-category', all: [['week']] },
  { intent: 'spending-vs-last-month', all: [['spend', 'money'], ['month', 'more', 'less', 'compare']] },
]

/** Phrases matched on the normalised text before the token rules (multi-word). */
export const STEWARD_PHRASES: { intent: StewardIntent; phrase: string }[] = [
  { intent: 'investment-advice', phrase: 'where should i put' },
  { intent: 'spending-vs-last-month', phrase: 'last month' },
  { intent: 'week-top-category', phrase: 'this week' },
]

/**
 * Words that tell someone what to do. Decision 70's condition: NO answer may
 * contain one. Asserted over this module's strings and over every rendered
 * answer in `e2e/steward.spec.ts`. Matched as whole words, case-insensitive.
 */
export const STEWARD_INSTRUCTION_WORDS = [
  'should',
  'try',
  'consider',
  'cut',
  'reduce your',
  'we recommend',
  'recommend',
  'you need to',
  'you must',
  'avoid',
  'stop',
  'spend less',
]

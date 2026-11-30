/**
 * ─────────────────────────────────────────────────────────────────────────────
 * WHAT THE STEWARD SAYS — Gate 116. One pure function from a question and the
 * user's records to a structured answer. No React, no clock: the anchor is the
 * newest ledger row (Decision 65 = E) and every figure comes from `derive.ts`.
 *
 * AN ANSWER IS A SNAPSHOT. It is computed when the question is asked and kept in
 * the session thread (Decision 66 = H), so an earlier answer reads as it was
 * when it was given; a new question re-derives from the data as it is now.
 * Nothing here is stored and nothing typed is saved.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import {
  STEWARD_EMERGENCY_GOAL_ID,
  STEWARD_QUESTIONS,
  type StewardIntent,
} from '../data/steward'
import {
  allocation,
  budgetSummary,
  goalProjection,
  matchIntent,
  searchAll,
  searchIsEmpty,
  spendingComparison,
  topCategoryInWindow,
  type Allocation,
  type BudgetSummaryRow,
  type GoalProjection,
  type SpendingComparison,
  type StewardSearchResults,
  type WindowSpending,
} from '../data/derive'
import type { Budget, CryptoHolding, Goal, Holding, Transaction } from '../data/types'

/** Everything an answer reads. */
export interface StewardData {
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
  holdings: Holding[]
  cryptoHoldings: CryptoHolding[]
}

export type StewardAnswer =
  | { kind: 'spending'; comparison: SpendingComparison | null }
  | { kind: 'reduce'; comparison: SpendingComparison | null }
  | { kind: 'week'; week: WindowSpending | null }
  | { kind: 'budgets'; budgets: BudgetSummaryRow[] }
  | { kind: 'goals'; projections: GoalProjection[]; anchorMonth: string | null }
  | { kind: 'increase-options' }
  | {
      kind: 'increase'
      extra: number
      projections: { base: GoalProjection; withExtra: GoalProjection }[]
      anchorMonth: string | null
    }
  | { kind: 'refusal'; allocation: Allocation; emergencyGoalId: string | null }
  | { kind: 'search'; query: string; results: StewardSearchResults }
  | { kind: 'fallback'; query: string }

export interface StewardTurn {
  id: number
  /** What the user sent — a chip's label or the typed text, trimmed. */
  question: string
  answer: StewardAnswer
}

function anchorMonthOf(transactions: Transaction[]): string | null {
  let newest = ''
  for (const t of transactions) if (t.occurredAt > newest) newest = t.occurredAt
  return newest === '' ? null : newest.slice(0, 7)
}

/** The answer to a known question. */
export function answerIntent(intent: StewardIntent, data: StewardData): StewardAnswer {
  switch (intent) {
    case 'spending-vs-last-month':
      return { kind: 'spending', comparison: spendingComparison(data.transactions) }
    case 'reduce-spending':
      return { kind: 'reduce', comparison: spendingComparison(data.transactions) }
    case 'week-top-category':
      return { kind: 'week', week: topCategoryInWindow(data.transactions) }
    case 'budget-status':
      return { kind: 'budgets', budgets: budgetSummary(data.budgets, data.transactions) }
    case 'goal-on-track':
      return {
        kind: 'goals',
        projections: data.goals.map((g) => goalProjection(g, data.transactions)),
        anchorMonth: anchorMonthOf(data.transactions),
      }
    case 'increase-savings':
      return { kind: 'increase-options' }
    case 'investment-advice':
      return {
        kind: 'refusal',
        allocation: allocation(data.holdings, data.cryptoHoldings, data.goals),
        emergencyGoalId: data.goals.some((g) => g.id === STEWARD_EMERGENCY_GOAL_ID)
          ? STEWARD_EMERGENCY_GOAL_ID
          : null,
      }
  }
}

/** Q5's follow-up: the same projections with `extra` a month added. */
export function answerExtra(extra: number, data: StewardData): StewardAnswer {
  return {
    kind: 'increase',
    extra,
    projections: data.goals.map((g) => ({
      base: goalProjection(g, data.transactions),
      withExtra: goalProjection(g, data.transactions, extra),
    })),
    anchorMonth: anchorMonthOf(data.transactions),
  }
}

/**
 * Typed text -> an answer (Decision 64 = B): a question the keywords match, else
 * a search of the user's own records, else the honest fallback.
 */
export function answerText(text: string, data: StewardData): StewardAnswer {
  const query = text.trim()
  const intent = matchIntent(query)
  if (intent !== null) return answerIntent(intent, data)
  const results = searchAll(query, data)
  if (!searchIsEmpty(results)) return { kind: 'search', query, results }
  return { kind: 'fallback', query }
}

/** The label a known question is sent as (the chip's own text). */
export function questionLabel(intent: StewardIntent): string {
  return STEWARD_QUESTIONS.find((q) => q.intent === intent)?.label ?? intent
}

import { useCallback, useEffect, useState } from 'react'
import { CardMonthlyBudget, ToastMobile } from '@monarch/design-system'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAccounts } from '../../accounts/AccountsProvider'
import { useBudgets } from '../../budgets/BudgetsProvider'
import { EmptyState } from '../../components/EmptyState'
import {
  budgetAvailable,
  budgetPercentLeft,
  budgetPeriodLabel,
  budgetSpent,
} from '../../data/derive'
import { formatMyr, formatSignedMyr } from '../../data/format'
import { TODAY } from '../../data/today'
import type { Amount } from '../../data/types'
import { BudgetFormModal } from './components/BudgetFormModal'
import { FINANCE_TAB_STATE_KEY, budgetDeletedNotice, pushFromFinanceTab } from './financeTabs'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * Flow 10 — the Budget tab (`Finance_Budget`, Figma `1266:14334`). Gate 67.
 *
 * One DS `CardMonthlyBudget` per budget, in seed order, then the `addNew` card.
 * Figma's `Frame 452` is a column with a 16px side inset and 12px between cards:
 * `.mvp-column` supplies the inset from `--mvp-gutter` and `.mvp-budget` the gap.
 *
 * `sizing="fill"` ON EVERY CARD, INCLUDING `addNew` — the precedent the app
 * already uses for `Field` and `Select`. The card is a flex item of a COLUMN, so
 * `align-items: stretch` gives it the column's width: 343 at 375 (Figma's own
 * box) and 398 at 430, where `fixed` would leave 55px empty.
 *
 * ─────────────────────────── EVERY FIGURE IS DERIVED ───────────────────────────
 *
 * Decision 2A: spent is the outflows in the budget's categories dated inside its
 * range. The ring and the "N%" label take ONE integer (`budgetPercentLeft`,
 * floored and clamped), so they cannot disagree. The ring's centre amount is
 * AVAILABLE, which is what Figma draws there (its "RM 700" is also the
 * "Available" row).
 *
 * TWO DECIMALS, NOT FIGMA'S WHOLE NUMBERS. Figma prints "RM 700" because its
 * figures happened to be whole. `formatMyr` always prints two decimals, and the
 * formatter rule wins. This is a recorded divergence, not a defect.
 *
 * OVERSPENT (undrawn in Figma). Available prints NEGATIVE, through
 * `formatSignedMyr`, which is only used when the figure is below zero. A
 * positive "+RM" would read as income. The ring shows 0. There is no warning
 * colour: `--mapped-text-warning-default` fails contrast and is paused for the
 * DS round.
 * ─────────────────────────────────────────────────────────────────────────────
 */
function availableLabel(available: Amount): string {
  return available < 0 ? formatSignedMyr(available) : formatMyr(available)
}

/*
  "DETAILS" IS WIRED (Gate 69): it navigates to the budget's drilldown,
  `/finance/budget/:budgetId`, whose Back returns here — to the Budget tab.

  "ADD NEW BUDGET" IS WIRED (Gate 71): it opens the Create modal
  (`BudgetFormModal`, Figma `1266:14335`). Save appends the budget and closes;
  the new card, just above Add New, IS the feedback — Figma draws no toast.

  "BUDGET DELETED" IS SHOWN HERE, NOT ON THE DRILLDOWN. Delete lives in the
  drilldown's Edit modal, and the drilldown unmounts as it navigates here, so
  the delete carries a flag in router location state (`budgetDeletedNotice`).
  It is read ONCE, into state, and the location entry is then REPLACED without
  it — so a reload or a history step onto this entry cannot raise it again.
  The toast is the receipts toast's own fixed element and modifier, which is
  what `/finance`'s nav, scrim and FAB were measured against at Gate 51.
*/
/** Full stop to match the receipt toast, "Receipt deleted." (Gate 71-B, decision 3D). */
const DELETED_TOAST = 'Budget deleted.'

export function BudgetTab() {
  const { budgets, createBudget } = useBudgets()
  const { transactions } = useAccounts()
  const navigate = useNavigate()
  const location = useLocation()
  const [isCreating, setIsCreating] = useState(false)
  const [showDeleted, setShowDeleted] = useState(() => budgetDeletedNotice(location.state))

  useEffect(() => {
    if (budgetDeletedNotice(location.state)) {
      navigate(location.pathname, { replace: true, state: { [FINANCE_TAB_STATE_KEY]: 'budget' } })
    }
  }, [location.state, location.pathname, navigate])

  // Stable, the G31 convention: an `onClose` that reaches a DS overlay never
  // changes identity while it is open.
  const closeCreate = useCallback(() => setIsCreating(false), [])

  return (
    <>
      <div className="mvp-budget mvp-column">
        {budgets.map((budget) => {
          const available = budgetAvailable(budget, transactions)
          return (
            <CardMonthlyBudget
              key={budget.id}
              title={budget.name}
              period={budgetPeriodLabel(budget, TODAY.getFullYear())}
              percentage={budgetPercentLeft(budget, transactions)}
              amountLeft={availableLabel(available)}
              totalAmount={formatMyr(budget.limit)}
              availableAmount={availableLabel(available)}
              spentAmount={formatMyr(budgetSpent(budget, transactions))}
              onDetailsClick={() =>
                pushFromFinanceTab(navigate, location, 'budget', `/finance/budget/${budget.id}`)
              }
              sizing="fill"
            />
          )
        })}
        {/*
          AT ZERO BUDGETS, TWO LINES ABOVE THE ADD NEW CARD (Gate 88, fork F2).
          Deleting both seeded budgets used to leave the DS Add New card alone
          over blank space. The card stays as it is — Figma's own creation
          affordance (`card/monthly budget` `State=Add new`, `237:1702`) — so the
          text says what a budget is and carries no action of its own.
        */}
        {budgets.length === 0 && (
          <EmptyState
            layout="section"
            title="No budgets"
            description="Set a spending limit for a date range and the categories it covers."
          />
        )}
        <CardMonthlyBudget state="addNew" onAddNew={() => setIsCreating(true)} sizing="fill" />
      </div>

      {isCreating && (
        <BudgetFormModal
          mode="create"
          onClose={closeCreate}
          onSave={(input) => {
            createBudget(input)
            setIsCreating(false)
          }}
        />
      )}

      {showDeleted && (
        <div className="mvp-finance-detail__toast mvp-finance-detail__toast--above-chrome">
          <ToastMobile
            appearance="success"
            title={DELETED_TOAST}
            role="status"
            onDismiss={() => setShowDeleted(false)}
          />
        </div>
      )}
    </>
  )
}

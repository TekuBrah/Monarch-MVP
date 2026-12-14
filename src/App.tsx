import { Route, Routes } from 'react-router-dom'
import { AppShell } from './shell/AppShell'
import { ComingSoon } from './components/ComingSoon'
import { BudgetDetailScreen } from './flows/finance/BudgetDetailScreen'
import { CommitmentDetailScreen } from './flows/finance/CommitmentDetailScreen'
import { FinanceScreen } from './flows/finance/FinanceScreen'
import { GoalDetailScreen } from './flows/finance/GoalDetailScreen'
import { HoldingDetailScreen } from './flows/finance/HoldingDetailScreen'
import { HomepageScreen } from './flows/homepage/HomepageScreen'
import { SettingsScreen } from './settings/SettingsScreen'
import { TransferScreen } from './flows/transfer/TransferScreen'
import { SelectTokenScreen } from './flows/transfer/SelectTokenScreen'
import { CryptoSendScreen } from './flows/transfer/CryptoSendScreen'
import { SendScreen } from './flows/transfer/SendScreen'
import { TransferDoneScreen } from './flows/transfer/TransferDoneScreen'
import { NewRecipientScreen } from './flows/transfer/NewRecipientScreen'
import { AcademyScreen } from './flows/academy/AcademyScreen'
import { OnboardingScreen } from './onboarding/OnboardingScreen'

/**
 * The route table. One place to see every screen in the app (architecture
 * §1.5), which is worth the trivial rebase when two flow branches both append
 * a line here.
 *
 * Phase 5.3 Flow 1 — Homepage. Note what is NOT a route: the Accounts/Crypto
 * switch. Those are two selected-states of one screen, so they are Tabs state
 * inside `HomepageScreen` and the URL never changes (Flow 1 §3).
 *
 * The other nav destinations render the same
 * `ComingSoon` mechanism the Cards and Stocks tabs use — one mechanism, not a
 * second placeholder convention. Each becomes a real flow on its own branch.
 *
 * The Steward FAB no longer has a route (Gate 116, Decision 67 = J): it opens
 * the Monarch Steward sheet over the current screen (`AppShell`).
 */
export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomepageScreen />} />

        {/* Flow 4 (Gate 92) — the recipient picker. */}
        <Route path="transfer" element={<TransferScreen />} />
        {/* Flow 4 (Gate 93) — the amount screen for one recipient, and the success
            page for one written send. Both are drill-downs with their own chrome
            (`chrome.ts`); the success page carries the row's id so a reload can
            read it back (fork X3). */}
        <Route path="transfer/crypto/:recipientId" element={<SelectTokenScreen />} />
        <Route path="transfer/crypto/send/:tokenId" element={<CryptoSendScreen />} />
        <Route path="transfer/send/:recipientId" element={<SendScreen />} />
        {/* Gate 101 (Flow 6): add a new bank recipient — three steps, one route,
            each step its own history entry (R101-1). */}
        <Route path="transfer/new" element={<NewRecipientScreen />} />
        <Route path="transfer/done/:transactionId" element={<TransferDoneScreen />} />
        {/*
          Flow 7. ONE route for the overview, whose five tabs are in-screen state
          the same way the Homepage's four are — and one route PER HOLDING for
          the drill-downs, because those genuinely are separate screens with
          their own chrome (B7: overview present, drill-downs suppressed).

          The holding is a route param, not a route-scoped provider (B8) — the
          data comes from the app-level `useAccounts()` every other screen reads.
        */}
        <Route path="finance" element={<FinanceScreen />} />
        <Route path="finance/holding/:holdingId" element={<HoldingDetailScreen />} />
        {/* Flow 10 (Gate 69) — one route per budget, for the same B7/B8 reasons
            as the holdings: its own chrome, and data from `useBudgets()`. */}
        <Route path="finance/budget/:budgetId" element={<BudgetDetailScreen />} />
        {/* Flow 11 (Gate 78) — one route per goal. The path carries `plans/goals`
            rather than the budgets' flatter `finance/budget/<id>` because the
            Plans tab holds TWO kinds of detail: a commitment drill-down lands at
            `finance/plans/commitments/<id>` (Gate 80), and a single
            `finance/plans/<id>` could not tell the two id spaces apart. Same
            B7/B8 reasons otherwise — its own chrome, and data from
            `useAccounts()`. */}
        <Route path="finance/plans/goals/:goalId" element={<GoalDetailScreen />} />
        {/* Flow 11 (Gate 80) — the sibling the comment above names. */}
        <Route
          path="finance/plans/commitments/:commitmentId"
          element={<CommitmentDetailScreen />}
        />
        <Route
          path="more"
          element={
            <ComingSoon
              headingLevel="h1"
              title="More"
              description="Profile, receipts, settings and everything else."
              icon="icon_more"
            />
          }
        />

        {/* Gate 87 — Settings, opened from the header avatar on `/` and
            `/finance`. A pushed screen with its own chrome (`chrome.ts`). */}
        <Route path="settings" element={<SettingsScreen />} />

        {/* Flow 2 (Gate 109) — Monarch Academy: one route, App Guide and Wealth
            Wisdom as in-screen tab state (B7). Opened from Home's promo band and
            its Explore link (R107-5). */}
        <Route path="academy" element={<AcademyScreen />} />

        {/* Flow 12 (Gate 120) — the welcome and its labelled demo sign-up. One
            route; each step is its own history entry (R120-3). The shell sends a
            device that has not seen it here first (R120-2). */}
        <Route path="welcome" element={<OnboardingScreen />} />

      </Route>
    </Routes>
  )
}

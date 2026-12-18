import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { HeaderBg, Tabs } from '@monarch/design-system'
import type { TabItem } from '@monarch/design-system'
import { mediaUrl } from '../../config/media'
import { PROFILE } from '../../data/profile'
import { BudgetTab } from './BudgetTab'
import { FinanceOverview } from './FinanceOverview'
import { PlansTab } from './PlansTab'
import { ReceiptsTab } from './ReceiptsTab'
import { useScreenTab } from '../../shell/screenTab'
import { TransactionsLedger } from './TransactionsLedger'
import { FINANCE_TAB_STATE_KEY, requestedFinanceTab } from './financeTabs'
import './finance.css'

/**
 * Flow 7 — `Finance_Overview01`.
 *
 * ONE ROUTE, FIVE TAB STATES, the same shape Flow 1 established: the tabs are
 * selected-states of one screen, not five destinations, so the selection is
 * `useState` here and never reaches the URL. Only the drill-downs are routes,
 * because those genuinely are separate screens with their own chrome.
 *
 * FIVE TABS — this is what DS v1.2.0 was cut for. Two things were checked
 * before building it and both mattered:
 *
 *  - `TabsProps.tabs` has never carried a count constraint and the roving
 *    tabindex already computes from `tabs.length`, so five tabs needed nothing
 *    new. The gap was in FIGMA, which ships no five-tab variant — not in the DS.
 *  - The five real labels measure 426.44px of natural width in a 343px row, so
 *    the last tab used to spill 83px past the phone frame, unclipped and
 *    unreachable. `.mn-tabs` had no `overflow-x` at all and the tabs cannot
 *    shrink — `flex-shrink: 1` is defeated by `min-width: auto`, and
 *    "Transactions" is a single word with no wrap point.
 *
 * `isScrollable` is the DS's answer and it is deliberately NOT an MVP wrapper.
 * An outer `overflow-x` div could scroll the row, but only `Tabs` knows which
 * tab is selected, so only `Tabs` can scroll the selected one INTO VIEW on
 * arrow-key navigation. A wrapper fails that silently, with a green build, and
 * three Sections need this behaviour.
 */
const TABS: TabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'budget', label: 'Budget' },
  { id: 'plans', label: 'Plans' },
  { id: 'receipts', label: 'Receipts' },
]

const TAB_IDS = TABS.map((t) => t.id)

export function FinanceScreen() {
  /*
    GATE 69 — a drill-down may ask to land on a specific tab (the budget
    drilldown's Back asks for Budget). Read ONCE, from router location state,
    validated against `TABS`; see `financeTabs.ts`. The literal fallback stays
    in this expression because the harness identifies the default tab by
    parsing it (`parseTabbedScreen` in `e2e/harness.ts`).
  */
  const location = useLocation()
  const [selected, setSelected] = useState<string>(
    () => requestedFinanceTab(location.state, TAB_IDS) ?? 'overview',
  )
  // The shell's Steward writes this tab into the entry under its sheet.
  useScreenTab(FINANCE_TAB_STATE_KEY, selected)
  const navigate = useNavigate()

  // GATE 87 — the header photo opens Settings. Store the tab in THIS history
  // entry first (the Gate 69 handoff above reads it on the way back), then push.
  const openSettings = () => {
    navigate('/finance', { replace: true, state: { [FINANCE_TAB_STATE_KEY]: selected } })
    navigate('/settings')
  }

  return (
    <div className="mvp-finance">
      {/*
        `HeaderBg variant="compact"` — verified against DS source rather than
        assumed from the name: it renders an avatar, a centred title and a
        notification button with its dot badge, over a background slot and a
        scrim. Figma's 112-tall `Header` draws the same nodes under a drawn 44px
        status row; `statusBar="system"` (DS v2.21.0, Gate 125 R125-1) draws no
        status row, so the header is 68 at inset 0 and the real status bar sits
        above it.

        The banner and avatar are the SAME two logical slots the Homepage uses,
        resolved through `src/config/media.ts` (Gate 1). Wired here as well as
        on the Homepage on purpose: this header's background box measures
        identically (viewport × 68 since Gate 125), and the two were already documented as
        sharing one stand-in fill, so one slot serves both and the two headers
        still "cannot drift apart". The gradient class rides along on the `<img>`
        as its load-failure fallback.

        Note this variant also lays a bottom-up black legibility scrim over the
        image — DS-owned, and the reason the banner README asks for subjects
        composed toward the top.
      */}
      <HeaderBg
        variant="compact"
        background={
          <img className="mvp-finance__header-bg" src={mediaUrl('banner')} alt="" />
        }
        title="Finance"
        headingTarget="title"
        avatarName={PROFILE.firstName}
        avatarSrc={mediaUrl(PROFILE.photoSlot)}
        statusBar="system"
        hasNotification
        onAvatarClick={openSettings}
        avatarAriaLabel="Settings"
      />

      <div className="mvp-finance__tabs">
        <Tabs
          tabs={TABS}
          selectedId={selected}
          onChange={setSelected}
          ariaLabel="Finance sections"
          isScrollable
        />
      </div>

      {/*
        THE OVERVIEW'S "Savings Goals" CARD JUMPS TO THIS SCREEN'S PLANS TAB, and
        it does so through a CALLBACK rather than `navigate`. The Finance tabs
        are selected-states of one mounted screen and never reach the URL (B7),
        so `navigate('/finance', { state: … })` from a card already ON
        `/finance` would not remount `FinanceScreen` and the `useState`
        initialiser that reads `requestedFinanceTab` would never re-run — the
        tap would do nothing at all. Only the screen that owns `selected` can
        change it, which is why the callback is passed down rather than the
        route being written to.
      */}
      {selected === 'overview' && (
        <FinanceOverview onShowPlans={() => setSelected('plans')} />
      )}
      {selected === 'transactions' && <TransactionsLedger />}
      {/*
        Flow 10 (Gate 67) replaced this tab's `ComingSoon` stub. It has the
        same shape as Receipts at Gate 48: the walk state `/finance [tab:budget]`
        already existed, so this CHANGES its four baselines and adds none.
      */}
      {selected === 'budget' && <BudgetTab />}
      {/*
        Flow 11 (Gate 76) replaced this tab's `ComingSoon` stub — the same shape
        as Receipts at Gate 48 and Budget at Gate 67: the walk state
        `/finance [tab:plans]` already existed, so this CHANGES its four
        baselines and adds none.

        `ComingSoon` IS NO LONGER IMPORTED BY THIS FILE. It is still live —
        `/transfer`, `/more` and `/steward` in `App.tsx`, and the Homepage's
        Cards and Stocks tabs — but this screen no longer has a stubbed tab.
      */}
      {selected === 'plans' && <PlansTab />}
      {/*
        Flow 9 (Gate 48) replaced this tab's `ComingSoon` stub. THE WALK STATE
        WAS ALREADY THERE — `/finance [tab:receipts]` has been one of the 26 since
        the tab list did, with four committed baselines — so this gate CHANGES
        four baselines and adds none. `ComingSoon` is still imported, and since
        Gate 67 it is used by Plans alone.
      */}
      {selected === 'receipts' && <ReceiptsTab />}
    </div>
  )
}

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { HeaderBg, Tabs } from '@monarch/design-system'
import type { TabItem } from '@monarch/design-system'
import { ComingSoon } from '../../components/ComingSoon'
import { mediaUrl } from '../../config/media'
import { PROFILE } from '../../data/profile'
import { HomepageCrypto } from './HomepageCrypto'
import { HomepageFiat } from './HomepageFiat'
import { HOME_TAB_STATE_KEY, requestedHomeTab } from './homeTabs'
import { TRANSFER_TAB_STATE_KEY } from '../transfer/transferTabs'
import { destinationTarget } from '../academy/academyTabs'
import { FINANCE_TAB_STATE_KEY } from '../finance/financeTabs'
import type { AcademyDestination } from '../../data/academy'
import type { InsightDestination } from '../../data/types'
import { raiseNotice } from '../../shell/notices'
import { useScreenTab } from '../../shell/screenTab'
import './homepage.css'

/**
 * Flow 1 — the Homepage.
 *
 * ONE ROUTE, FOUR TAB STATES. Flow 1 §3 settled this: "Semantically these are
 * not sequential steps. They are two selected-states of one screen; the
 * transition between them is the `Tabs` component, i.e. in-screen state, not a
 * route change. Two screens, one destination." So the selected tab is
 * `useState` here and never appears in the URL.
 *
 * Header and Tabs live at this level rather than in each panel, which is what
 * makes two Figma defects unrepresentable in code:
 *  - SYS-10, header height varying 44/48/68 (and 64/112 for `Header`): one
 *    component, one size, rendered once.
 *  - SYS-11 / A3, `Tabs` at 343 on Fiat and 306 on Crypto: one instance,
 *    fill-container, so there is nothing to disagree.
 *
 * A1 — RESOLVED: Cards and Stocks have no content by decision, and show the
 * "coming soon" state rather than a missing screen.
 */

const TABS: TabItem[] = [
  { id: 'accounts', label: 'Accounts' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'cards', label: 'Cards' },
  { id: 'stocks', label: 'Stocks' },
]

const TAB_IDS = TABS.map((t) => t.id)

export function HomepageScreen() {
  /*
    GATE 87 — coming Back from Settings lands on the tab the user left, read
    ONCE from router location state (`homeTabs.ts`). The literal fallback stays
    in this expression because the harness identifies the default tab by
    parsing it (`parseTabbedScreen` in `e2e/harness.ts`).
  */
  const location = useLocation()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string>(
    () => requestedHomeTab(location.state, TAB_IDS) ?? 'accounts',
  )
  // The shell's Steward writes this tab into the entry under its sheet.
  useScreenTab(HOME_TAB_STATE_KEY, selected)

  // Store the tab in THIS history entry, then push Settings — so Back returns
  // here on the same tab, and Back from here does not loop to Settings.
  const openSettings = () => {
    navigate('/', { replace: true, state: { [HOME_TAB_STATE_KEY]: selected } })
    navigate('/settings')
  }

  // Gate 92 (R92-3): a balance card's Send skips the Transfer sheet. The same
  // mechanism as Settings — this entry keeps the tab, so Back lands on it — and
  // the picker opens on the matching tab (Bank for Accounts, Crypto for Crypto).
  const openTransfer = (transferTab: 'bank' | 'crypto') => {
    navigate('/', { replace: true, state: { [HOME_TAB_STATE_KEY]: selected } })
    navigate('/transfer', { state: { [TRANSFER_TAB_STATE_KEY]: transferTab } })
  }

  // Gate 109 (R107-5): the promo band and its Explore link open the Academy, the
  // same mechanism again, so Back from it lands on this tab.
  const openAcademy = () => {
    navigate('/', { replace: true, state: { [HOME_TAB_STATE_KEY]: selected } })
    navigate('/academy')
  }

  // Gate 109 (Decision 43): the three Academy tiles do what the same tile does in
  // the App Guide — its screen, or "Coming soon." when it has none.
  const openDestination = (destination: AcademyDestination | null) => {
    if (destination === null) {
      raiseNotice('coming-soon')
      return
    }
    const target = destinationTarget(destination)
    navigate('/', { replace: true, state: { [HOME_TAB_STATE_KEY]: selected } })
    navigate(target.path, { state: target.state })
  }

  // Gate 128 (R128-4): an Insights card opens the screen that shows its figure.
  // The same mechanism again, so Back lands on this tab.
  const openInsight = (destination: InsightDestination) => {
    navigate('/', { replace: true, state: { [HOME_TAB_STATE_KEY]: selected } })
    switch (destination.screen) {
      case 'commitment':
        navigate(`/finance/plans/commitments/${destination.commitmentId}`)
        return
      case 'finance-plans':
        navigate('/finance', { state: { [FINANCE_TAB_STATE_KEY]: 'plans' } })
        return
      case 'finance-transactions':
        navigate('/finance', { state: { [FINANCE_TAB_STATE_KEY]: 'transactions' } })
        return
    }
  }

  return (
    <div className="mvp-home">
      {/*
        `HeaderBg` renders the avatar, greeting and notification bell itself.
        `statusBar="system"` (DS v2.21.0, Gate 125 R125-1): it draws no status
        row; the platform draws the real one, and the header pads its content by
        the platform's top inset plus 8px, so it is 68 tall at inset 0 and the
        photograph still reaches the top edge. Its `background` is a deliberate slot — Figma fills it with
        a photograph (`img/bg01`).

        Both image slots now resolve through `src/config/media.ts`, never a
        literal path, so a real photo is dropped into `public/media/<slot>/` and
        picked up on refresh with no code change here (Gate 1).

        The gradient class stays ON the `<img>` rather than being deleted: it is
        the element's own `background-image`, so it shows through only if the
        file is missing or fails to decode. Dead CSS became a real fallback —
        which matters precisely because `public/` paths are not build-verified.

        No sizing CSS is needed. DS `HeaderBg.css` already covers the slot:
        `.mn-header-bg__background > *` sets width/height 100% + `object-fit:
        cover`, and the container is `aria-hidden`, so `alt=""` is belt and
        braces rather than the thing doing the work.
      */}
      <HeaderBg
        variant="noSearchBar"
        background={
          <img className="mvp-home__header-bg" src={mediaUrl('banner')} alt="" />
        }
        greeting={`Hi, ${PROFILE.firstName} 👋`}
        headingTarget="greeting"
        avatarName={PROFILE.firstName}
        avatarSrc={mediaUrl(PROFILE.photoSlot)}
        statusBar="system"
        hasNotification
        onAvatarClick={openSettings}
        avatarAriaLabel="Settings"
      />

      <div className="mvp-home__tabs">
        <Tabs
          tabs={TABS}
          selectedId={selected}
          onChange={setSelected}
          ariaLabel="Account type"
        />
      </div>

      {selected === 'accounts' && (
        <HomepageFiat
          onSend={() => openTransfer('bank')}
          onOpenAcademy={openAcademy}
          onOpenDestination={openDestination}
          onOpenInsight={openInsight}
        />
      )}
      {selected === 'crypto' && <HomepageCrypto onSend={() => openTransfer('crypto')} />}
      {selected === 'cards' && (
        <ComingSoon
          title="Cards"
          description="Your physical and virtual cards will live here."
          icon="icon_bank"
        />
      )}
      {selected === 'stocks' && (
        <ComingSoon
          title="Stocks"
          description="Buy, sell and track your holdings from one place."
          icon="icon_stocks"
        />
      )}
    </div>
  )
}

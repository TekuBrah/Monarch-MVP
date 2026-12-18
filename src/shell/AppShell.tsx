import { BottomNavigation, Icon, IconObject } from '@monarch/design-system'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '../theme/ThemeProvider'
import { chromeFor } from './chrome'
import { NAV_ITEMS, REPURPOSED_NAV } from './navItems'
import { NoticeHost } from './NoticeHost'
import { ScreenTabContext, type ScreenTabHolder } from './screenTab'
import { currentNotice, dismissNotice, raiseNotice } from './notices'
import { TransferSheet } from './TransferSheet'
import { TransferDraftProvider } from '../flows/transfer/transferDraft'
import { STEWARD_OPEN_LABEL } from '../data/steward'
import { StewardSheet, type StewardTarget } from '../steward/StewardSheet'
import {
  stewardDestinationState,
  stewardIsOpen,
  stewardVisit,
  withStewardOpen,
} from '../steward/stewardHistory'
import { useStatusBarColor } from './useStatusBarColor'
import { useRouteFocus } from './routeFocus'
import { useOnboarded } from '../onboarding/onboardingFlag'
import { WELCOME_PATH, stepOf } from '../onboarding/onboardingSteps'
import './AppShell.css'

export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { pathname } = location
  const { theme } = useTheme()

  // EXPLICIT config, never inferred from what the screen renders (§5).
  const chrome = chromeFor(pathname)

  // Gate 120 (R120-2): a device that has not seen the welcome is sent to it.
  // THIS RUNS ONLY AFTER THE STORE IS READ: the shell renders only once
  // `hydrate()` has resolved and set `data-store` on #root (`main.tsx`), so the
  // redirect can never race the hydration. A deep link lands on the welcome,
  // REPLACING its own entry; finishing goes to Home, not back to the link.
  const onboarded = useOnboarded()
  const needsWelcome = !onboarded && pathname !== WELCOME_PATH

  // The welcome's first screen puts brand blue at y=0; its steps, the page.
  // Gate 125 (R125-2): the same axis decides who reserves the platform's top
  // inset. On `'page'` the shell pads it (`AppShell.css`); `'artwork'` and
  // `'brand'` surfaces reach y=0 and pad their own content.
  const statusBar =
    pathname === WELCOME_PATH && stepOf(location.state) === 'welcome' ? 'brand' : chrome.statusBar

  // Installed on Android the platform paints the status strip itself and grants
  // the app no region under it, so matching its colour to whatever this route
  // puts at y=0 is the only continuity available. Inert in a browser tab, by
  // construction — see useStatusBarColor for the full ruling.
  useStatusBarColor(statusBar, theme)

  // Gate 123 (Decision 63): after a user-initiated route change, focus the new
  // screen's heading, or on Back the control that left it. Called before the
  // guard's early return so the hook order never changes between renders.
  useRouteFocus()

  const items = NAV_ITEMS.map(({ path, ...item }) => ({
    ...item,
    isSelected: path !== null && path === pathname,
  }))

  const [isTransferOpen, setTransferOpen] = useState(false)
  const closeTransfer = useCallback(() => setTransferOpen(false), [])

  // Flow 3 (Gate 116): the Steward sheet is a history entry (Decision 67 = J).
  // The FAB pushes this path with `{ steward: true }`; ✕, the scrim and device
  // Back all go back one entry. A destination inside the sheet REPLACES that
  // entry, so Back from it lands on the screen the sheet was opened over.
  const isStewardOpen = stewardIsOpen(location.state)
  // A tabbed screen's tab, as the screen under the shell reports it.
  const screenTab = useRef<ScreenTabHolder['current']>(null)
  const openSteward = () => {
    // The Gate 87 standard: write the tab in force into THIS entry, then push,
    // so Back from a destination returns to it. The entry's other state stays
    // (the outlet is keyed on its visit number). A screen with no tabs leaves
    // its entry untouched.
    const tab = screenTab.current
    let under: unknown = location.state
    if (tab !== null) {
      under = { ...((location.state as object | null) ?? {}), ...tab }
      navigate(pathname, { replace: true, state: under })
    }
    navigate(pathname, { state: withStewardOpen(under) })
  }
  const closeSteward = useCallback(() => navigate(-1), [navigate])
  const goFromSteward = useCallback(
    (target: StewardTarget | null) => {
      if (target === null) {
        // An undrawn destination: close the sheet, then say so on the screen.
        navigate(-1)
        raiseNotice('coming-soon')
        return
      }
      navigate(target.path, {
        replace: true,
        state: stewardDestinationState(target.state, target.path === pathname),
      })
    },
    [navigate, pathname],
  )

  // A shell "Coming soon." belongs to the screen it was raised over — and so
  // does a refused transfer's message (Gate 106, R106-9).
  useEffect(() => {
    const kind = currentNotice()
    if (kind === 'coming-soon' || kind === 'send-refused') dismissNotice()
  }, [pathname])

  if (needsWelcome) return <Navigate to={WELCOME_PATH} replace />

  return (
    <div className="mvp-shell">
      <main className={statusBar === 'page' ? 'mvp-shell__main' : 'mvp-shell__main mvp-shell__main--surface-to-top'}>
        {/* Gate 93 (R93-7): the unsent send survives the To chevron's trip back
            to the picker, and is cleared when the path leaves /transfer*. */}
        <TransferDraftProvider>
          {/* Keyed so a Steward destination on the route already underneath
              remounts it and its tab initialiser reads the requested tab
              (R116-10); the key changes for nothing else. */}
          <Fragment key={stewardVisit(location.state)}>
            <ScreenTabContext.Provider value={screenTab}>
              <Outlet />
            </ScreenTabContext.Provider>
          </Fragment>
        </TransferDraftProvider>
      </main>

      {/*
        The Monarch Steward FAB. One position for every screen that shows it, which
        is F1 A9's fix — Figma has it at x=298 on Fiat and x=297 on Crypto, and
        a shell-owned FAB cannot drift by a pixel between two screens because
        there is only one of it.

        `IconObject color="ai"` is the DS's own gradient treatment, matching
        Figma's blue-400 -> blue-500 -> violet-500 ramp exactly. Nothing here
        names a colour.

        Gate 116: an ACTION, not a destination (Decision 67 = J) — it opens the
        Steward sheet over this screen as a history entry. Its name carries no
        "AI" (Decision 68 = L); the gradient stays as brand styling.
      */}
      {chrome.fab && (
        <button
          type="button"
          className="mvp-shell__fab"
          aria-label={STEWARD_OPEN_LABEL}
          onClick={openSteward}
        >
          <IconObject color="ai" shape="circle" size="xxl">
            <Icon name="logo_monarch" size="xl" />
          </IconObject>
        </button>
      )}

      {/*
        The scrim and the nav are one decision: the scrim exists only to give
        the nav's fade runway, so it appears exactly where the nav does and
        never on a screen whose chrome is suppressed.
      */}
      {chrome.nav !== 'suppressed' && <div className="mvp-shell__scrim" aria-hidden="true" />}

      {chrome.nav === 'present' && (
        <div className="mvp-shell__nav mvp-column">
          <BottomNavigation
            items={items}
            barWidth="fill"
            onSelect={(id) => {
              if (id === 'transfer') {
                setTransferOpen(true)
                return
              }
              const target = NAV_ITEMS.find((n) => n.id === id)
              if (target?.path) navigate(target.path)
            }}
          />
        </div>
      )}

      {/*
        Gate 92, R92-11: the bar repurposed on the recipient picker follows
        Figma `1266:14391` — the HUG pill, passed explicitly though it is the DS
        default. With "Recipients" marked `width: 'hug'` in `REPURPOSED_NAV`
        (R92-21, Decision 25 C, DS v2.11.1) it renders 191.672 wide (Figma draws
        190) with both labels on one line (register G59, closed).
      */}
      {chrome.nav === 'repurposed' && (
        <div className="mvp-shell__nav mvp-column">
          <BottomNavigation
            items={REPURPOSED_NAV[pathname] ?? []}
            barWidth="hug"
            onSelect={(id) => {
              if (id === 'scan-qr') raiseNotice('coming-soon')
            }}
          />
        </div>
      )}

      <TransferSheet
        isOpen={isTransferOpen}
        onClose={closeTransfer}
        onReceive={() => {
          setTransferOpen(false)
          raiseNotice('coming-soon')
        }}
        onSend={() => {
          setTransferOpen(false)
          navigate('/transfer')
        }}
      />

      <StewardSheet isOpen={isStewardOpen} onClose={closeSteward} onGo={goFromSteward} />

      {/*
        Gate 87: the app-level notices (storage failures, resets). It takes the
        slot of the old shell theme switch — a demo affordance not in the Figma
        design, removed here; dark mode is now a setting on `/settings`, reached
        from the header avatar.
      */}
      {/* Gate 109: a notice also rises above a FAB shown without a nav (the
          Academy, the first such route), or it would sit across the FAB. */}
      <NoticeHost aboveChrome={chrome.nav !== 'suppressed' || chrome.fab} />
    </div>
  )
}

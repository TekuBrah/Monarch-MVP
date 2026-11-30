import type { AcademyDestination } from '../../data/academy'
import { FINANCE_TAB_STATE_KEY } from '../finance/financeTabs'
import { TRANSFER_TAB_STATE_KEY } from '../transfer/transferTabs'

/**
 * THE ACADEMY TAB HANDOVER — Gate 116 (R109-7 said: none until a Wealth Wisdom
 * control navigates; the Steward's "Learn more in Monarch Academy" is that
 * control, Decision 72 = U). The same shape as Finance's `financeTab`: read ONCE
 * in `AcademyScreen`'s `useState` initialiser, validated against the tab ids,
 * so an unknown or missing value falls back to the default tab.
 */
export const ACADEMY_TAB_STATE_KEY = 'academyTab'

export function requestedAcademyTab(state: unknown, tabIds: readonly string[]): string | null {
  if (typeof state !== 'object' || state === null) return null
  const requested = (state as Record<string, unknown>)[ACADEMY_TAB_STATE_KEY]
  return typeof requested === 'string' && tabIds.includes(requested) ? requested : null
}

/**
 * Where an Academy destination lands, and on which tab — Decision 42's table,
 * through each screen's EXISTING tab-entry mechanism (no new one): Finance reads
 * `financeTab` (Gate 69), the picker reads `transferTab` (Gate 92). Each reads
 * the key once, in its `useState` initialiser.
 */
export function destinationTarget(destination: AcademyDestination): {
  path: string
  state?: Record<string, string>
} {
  switch (destination) {
    case 'transfer':
      return { path: '/transfer', state: { [TRANSFER_TAB_STATE_KEY]: 'bank' } }
    case 'transfer-crypto':
      return { path: '/transfer', state: { [TRANSFER_TAB_STATE_KEY]: 'crypto' } }
    case 'new-recipient':
      return { path: '/transfer/new' }
    case 'finance-overview':
      return { path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'overview' } }
    case 'finance-transactions':
      return { path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'transactions' } }
    case 'finance-budget':
      return { path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'budget' } }
    case 'finance-plans':
      return { path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'plans' } }
    case 'finance-receipts':
      return { path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'receipts' } }
    case 'settings':
      return { path: '/settings' }
  }
}

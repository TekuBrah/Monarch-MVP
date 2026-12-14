import { Button, HeaderDefault, Icon, ListItem, StatusBar, Tabs, Field } from '@monarch/design-system'
import type { TabItem } from '@monarch/design-system'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { NoResults } from '../../components/NoResults'
import { SectionHeader } from '../../components/SectionHeader'
import { TransactionMark } from '../../components/TransactionMark'
import { useAccounts } from '../../accounts/AccountsProvider'
import { useScreenTab } from '../../shell/screenTab'
import { filterRecipients, listPresence, recentRecipients, recipientAccountLine } from '../../data/derive'
import { CryptoRecipientList } from './CryptoRecipientList'
import { TRANSFER_TAB_STATE_KEY, requestedTransferTab } from './transferTabs'
import './transfer.css'

const TABS: TabItem[] = [
  { id: 'bank', label: 'Bank' },
  { id: 'crypto', label: 'Crypto' },
]

const TAB_IDS = TABS.map((t) => t.id)

/**
 * Gate 92 — the recipient picker, Figma `1266:14391` (Bank) and, from Gate 96,
 * `1266:14395` (Crypto). Each tab follows its own drawing, including the title:
 * "Send" over Bank, "Send Crypto" over Crypto.
 */
export function TransferScreen() {
  const location = useLocation()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string>(
    () => requestedTransferTab(location.state, TAB_IDS) ?? 'bank',
  )
  // An entry that names a tab keeps naming the one in force (`screenTab.ts`).
  useScreenTab(TRANSFER_TAB_STATE_KEY, selected)
  const [search, setSearch] = useState('')
  const { transactions, recipients } = useAccounts()
  // Gate 93 (DESIGN D10): whoever was sent to most recently comes first. Until
  // the first send this is Figma's own order, so the committed baselines hold.
  // Gate 101: `recipients` is the user's own plus the seeded five, and a
  // just-saved recipient counts as recent activity (R101-6).
  const visible = recentRecipients(filterRecipients(recipients, search), transactions)
  const presence = listPresence(recipients.length, visible.length)

  // Opened directly, Back replaces itself with Home rather than leaving the app.
  // Read from the history INDEX, not `location.key`: the app's first entry can
  // be rewritten into this picker (a crypto tap, a redirect from another
  // transfer screen), which gives it a new key while it is still the first one.
  const back = () => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (index === 0) navigate('/', { replace: true })
    else navigate(-1)
  }

  return (
    <div className="mvp-transfer">
      <StatusBar mode="Light" time="9:41" />
      <HeaderDefault
        title={selected === 'crypto' ? 'Send Crypto' : 'Send'}
        titleAs="h1"
        hasSubtitle={false}
        onBack={back}
      />

      <div className="mvp-transfer__tabs mvp-column">
        <Tabs tabs={TABS} selectedId={selected} onChange={setSelected} ariaLabel="Transfer type" />
      </div>

      {selected === 'bank' && (
        <div className="mvp-transfer__body mvp-column">
          <Field
            value={search}
            onChange={setSearch}
            placeholder="Search recipients"
            ariaLabel="Search recipients"
            sizing="fill"
            leadingIcon={<Icon name="search" size="m" />}
          />

          {presence === 'no-results' ? (
            <NoResults
              icon="search"
              title="No recipients match"
              description="Try a name, account number or bank."
              actionLabel="Clear search"
              onReset={() => setSearch('')}
            />
          ) : (
            <section className="mvp-transfer__recents">
              <SectionHeader label="Recent recipients" />
              <ul className="mvp-transfer__list">
                {visible.map((r) => (
                  <li key={r.id}>
                    <ListItem
                      type="profile"
                      leading={<TransactionMark mark={r.mark} size="l" />}
                      title={r.name}
                      titleInfo={recipientAccountLine(r)}
                      hasChevron={false}
                      onClick={() => navigate(`/transfer/send/${r.id}`)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Button
            variant="secondary"
            size="l"
            label="New recipient"
            leadingIcon={<Icon name="add" size="l" />}
            onClick={() => navigate('/transfer/new')}
          />
        </div>
      )}

      {selected === 'crypto' && <CryptoRecipientList />}
    </div>
  )
}

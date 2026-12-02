import {
  ChatBubble,
  DonutChart,
  Field,
  Icon,
  IconButton,
  IconObject,
  Label,
  Link,
  Logo,
  PromptChip,
  Sheet,
  TrendIndicator,
} from '@monarch/design-system'
import type { ChartHue } from '@monarch/design-system'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { useAccounts } from '../accounts/AccountsProvider'
import { TransactionMark } from '../components/TransactionMark'
import {
  STEWARD_ADVISER_LINE,
  STEWARD_ALLOCATION_LABEL,
  STEWARD_BUDGETS_LINK,
  STEWARD_DISCLOSURE,
  STEWARD_EXTRA_AMOUNTS,
  STEWARD_GREETING,
  STEWARD_IDEA_ACADEMY,
  STEWARD_IDEA_EMERGENCY,
  STEWARD_IDEAS_LABEL,
  STEWARD_ILLUSTRATION_NOTE,
  STEWARD_INCREASE_INTRO,
  STEWARD_INPUT_LABEL,
  STEWARD_NAME,
  STEWARD_PLACEHOLDER,
  STEWARD_QUESTION_GROUPS,
  STEWARD_QUESTIONS,
  STEWARD_REDUCE_QUESTION,
  STEWARD_REFUSAL,
  STEWARD_SEARCH_GROUPS,
  STEWARD_SEARCH_INTRO,
  STEWARD_SEND_LABEL,
  STEWARD_SUBTITLE,
  STEWARD_SUGGESTIONS_LABEL,
  STEWARD_THREAD_LABEL,
  STEWARD_VIEW_TRANSACTIONS,
  stewardFallback,
} from '../data/steward'
import type { AcademyDestination } from '../data/academy'
import {
  formatDay,
  formatMonthYear,
  formatMyr,
  formatPercentTenth,
  formatPercentWhole,
  formatPeriod,
  formatQuantity,
  formatSignedMyr,
  formatTimestamp,
  formatTrendPercent,
} from '../data/format'
import { TODAY } from '../data/today'
import { TRANSACTION_CATEGORIES } from '../data/transactions'
import { trendOf } from '../data/derive'
import type {
  Allocation,
  AllocationGroupId,
  BudgetSummaryRow,
  CategoryChange,
  GoalProjection,
  SpendingComparison,
  StewardSearchResults,
  WindowSpending,
} from '../data/derive'
import type { Holding, TransactionCategoryId } from '../data/types'
import { destinationTarget } from '../flows/academy/academyTabs'
import { ACADEMY_TAB_STATE_KEY } from '../flows/academy/academyTabs'
import { FINANCE_TAB_STATE_KEY, OPEN_TRANSACTION_STATE_KEY } from '../flows/finance/financeTabs'
import type { StewardAnswer, StewardTurn } from './answers'
import { useSteward } from './StewardProvider'
import './steward.css'

/** Where a Steward control leads; `null` is an undrawn destination ("Coming soon."). */
export interface StewardTarget {
  path: string
  state?: Record<string, unknown>
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE MONARCH STEWARD SHEET — Flow 3, Gate 116. Figma `1266:14409` (welcome),
 * `1266:14410` (an answer), `1266:14412` (the refusal), `1266:14411` (search).
 *
 * A DS `Sheet` over the current screen (Decision 67 = J), opened by the FAB as
 * a history entry; its header is the DS `ai` tone with the Monarch mark before
 * a CENTRED title (Decision 74 = AB, DS v2.18.0 G91). Every part is a DS
 * component (`PromptChip` G92, `ChatBubble` G93, `DonutChart`, `TrendIndicator`,
 * `IconObject`, `Logo`, `Label`, `Link`, `Field`, `IconButton`); this file only
 * composes them. Undrawn answers reuse the drawn answer's parts.
 *
 * THE THREAD IS `role="log"` (polite), always rendered so additions announce;
 * chips are buttons; a chip's text becomes the sent bubble.
 *
 * FOCUS AFTER A TURN (R117-1, Gate 117; supersedes that part of R116-2). A phone
 * opens its on-screen keyboard when a text field takes focus, over the answer
 * just asked for. So only a typed send, or a chip activated from a keyboard,
 * puts focus in the composer; a clicked or tapped chip leaves it on the thread,
 * which is not a control and draws no ring.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function StewardSheet({
  isOpen,
  onClose,
  onGo,
}: {
  isOpen: boolean
  onClose: () => void
  /** Leave the sheet for a screen; `null` raises "Coming soon.". */
  onGo: (target: StewardTarget | null) => void
}) {
  const { turns, askIntent, askText, askExtra } = useSteward()
  const [draft, setDraft] = useState('')
  const inputBox = useRef<HTMLFormElement>(null)
  const threadBox = useRef<HTMLDivElement>(null)
  const latest = useRef<HTMLDivElement>(null)
  const lastSeen = useRef(0)
  // Where focus goes when the next turn arrives; set by the act that asks.
  const focusNext = useRef<'composer' | 'thread'>('thread')

  const focusComposer = () => {
    inputBox.current?.querySelector('input')?.focus({ preventScroll: true })
  }

  // A click says how it was made: pointer and touch taps count their clicks
  // (`detail` 1 or more), while Enter or Space on a button arrives with 0.
  const noteActivation = (event: MouseEvent) => {
    focusNext.current = event.detail === 0 ? 'composer' : 'thread'
  }

  // A new turn: bring its question to the top of the scroll region and place
  // focus (R117-1). Scrolls the SHEET'S content only — never the page.
  useLayoutEffect(() => {
    if (!isOpen) return
    const newest = turns[turns.length - 1]
    if (!newest || !latest.current) return
    const content = latest.current.closest('.mn-sheet__content') as HTMLElement | null
    if (content) {
      const offset = latest.current.getBoundingClientRect().top - content.getBoundingClientRect().top
      content.scrollTop += offset - parseFloat(getComputedStyle(latest.current.parentElement!).paddingTop || '0')
    }
    if (newest.id !== lastSeen.current) {
      lastSeen.current = newest.id
      if (focusNext.current === 'composer') focusComposer()
      else threadBox.current?.focus({ preventScroll: true })
    }
  }, [turns, isOpen])

  useEffect(() => {
    if (!isOpen) setDraft('')
  }, [isOpen])

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (draft.trim() === '') return
    // Typing: the keyboard is already open, so it stays.
    focusNext.current = 'composer'
    askText(draft)
    setDraft('')
  }

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={STEWARD_NAME}
      headerTone="ai"
      headerTitleLeading={<Icon name="logo_monarch" size="l" />}
      className="mvp-steward"
      actions={
        <form className="mvp-steward__composer" ref={inputBox} onSubmit={send}>
          <Field
            name="steward-question"
            ariaLabel={STEWARD_INPUT_LABEL}
            placeholder={STEWARD_PLACEHOLDER}
            value={draft}
            onChange={setDraft}
            sizing="fill"
            autoComplete="off"
          />
          <IconButton
            variant="tertiary"
            size="m"
            ariaLabel={STEWARD_SEND_LABEL}
            icon={<Icon name="send" size="l" />}
            isDisabled={draft.trim() === ''}
            onClick={() => inputBox.current?.requestSubmit()}
          />
        </form>
      }
    >
      <div className="mvp-steward__body" onClickCapture={noteActivation}>
        {turns.length === 0 && <Welcome onAsk={askIntent} />}
        <div
          ref={threadBox}
          className="mvp-steward__thread"
          role="log"
          aria-live="polite"
          aria-label={STEWARD_THREAD_LABEL}
          tabIndex={-1}
        >
        {turns.map((turn, index) => (
          <Turn
            key={turn.id}
            turn={turn}
            isLatest={index === turns.length - 1}
            anchor={index === turns.length - 1 ? latest : undefined}
            onAsk={askIntent}
            onExtra={askExtra}
            onGo={onGo}
          />
        ))}
        </div>
      </div>
    </Sheet>
  )
}

/* ── The welcome (Figma 1266:14409) ───────────────────────────────────────── */

function Welcome({ onAsk }: { onAsk: (intent: (typeof STEWARD_QUESTIONS)[number]['intent']) => void }) {
  return (
    <div className="mvp-steward__welcome">
      <div className="mvp-steward__intro">
        <h3 className="mvp-steward__greeting type-header-h4">{STEWARD_GREETING}</h3>
        <p className="mvp-steward__subtitle type-header-h5">{STEWARD_SUBTITLE}</p>
        {/* Decision 69 = N — the one undrawn line. */}
        <p className="mvp-steward__disclosure type-body-caption">{STEWARD_DISCLOSURE}</p>
      </div>
      <div className="mvp-steward__groups">
        {STEWARD_QUESTION_GROUPS.map((group) => (
          <section key={group.id} className="mvp-steward__group" aria-labelledby={`steward-group-${group.id}`}>
            <p id={`steward-group-${group.id}`} className="mvp-steward__group-label type-body-m-semibold">
              {group.label}
            </p>
            <div className="mvp-steward__chips">
              {group.questions.map((q) => (
                <PromptChip
                  key={q.intent}
                  label={q.label}
                  variant="tinted"
                  tint={group.tint}
                  sizing="fill"
                  onClick={() => onAsk(q.intent)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

/* ── One exchange ─────────────────────────────────────────────────────────── */

function Turn({
  turn,
  isLatest,
  anchor,
  onAsk,
  onExtra,
  onGo,
}: {
  turn: StewardTurn
  isLatest: boolean
  anchor?: React.Ref<HTMLDivElement>
  onAsk: (intent: (typeof STEWARD_QUESTIONS)[number]['intent']) => void
  onExtra: (extra: number, label: string) => void
  onGo: (target: StewardTarget | null) => void
}) {
  return (
    <div className="mvp-steward__turn" ref={anchor}>
      <ChatBubble side="sent">{turn.question}</ChatBubble>
      <div className="mvp-steward__received">
        <AnswerBubbles answer={turn.answer} onGo={onGo} />
      </div>
      {/* Follow-ups belong to the newest answer only (R116-9); older turns keep
          their words but not their buttons, so the thread is never a wall of
          chips. The fallback's questions stay with their own turn, as they did
          inside its bubble: its sentence points at them. */}
      {(isLatest || turn.answer.kind === 'fallback') && (
        <Suggestions answer={turn.answer} onAsk={onAsk} onExtra={onExtra} onGo={onGo} />
      )}
    </div>
  )
}

const ref = TODAY.getFullYear()

/* A figure or a date never breaks across a line: "RM" stays with its number and
   "12 Sept" with its day. Non-breaking spaces, so the text reads the same to a
   screen reader and to `textContent` (whitespace-normalised). A range may still
   break at its " - ". */
const keep = (text: string) => text.replace(/ /g, '\u00A0')
const money = (value: number) => keep(formatMyr(value))
const signedMoney = (value: number) => keep(formatSignedMyr(value))
const day = (iso: string, referenceYear: number) => keep(formatDay(iso, referenceYear))
const period = (from: string, to: string, referenceYear: number) =>
  formatPeriod(from, to, referenceYear).split(' - ').map(keep).join(' - ')
const categoryOf = (id: TransactionCategoryId) => TRANSACTION_CATEGORIES.find((c) => c.id === id)!

function Strong({ children }: { children: ReactNode }) {
  return <strong className="type-body-sm-semibold">{children}</strong>
}

function AnswerBubbles({
  answer,
  onGo,
}: {
  answer: StewardAnswer
  onGo: (target: StewardTarget | null) => void
}) {
  switch (answer.kind) {
    case 'spending':
      return <SpendingAnswer comparison={answer.comparison} />
    case 'reduce':
      return <ReduceAnswer comparison={answer.comparison} onGo={onGo} />
    case 'week':
      return <WeekAnswer week={answer.week} />
    case 'budgets':
      return <BudgetAnswer budgets={answer.budgets} onGo={onGo} />
    case 'goals':
      return <GoalsAnswer projections={answer.projections} anchorMonth={answer.anchorMonth} />
    case 'increase-options':
      return (
        <ChatBubble side="received">
          <p>{STEWARD_INCREASE_INTRO}</p>
        </ChatBubble>
      )
    case 'increase':
      return <IncreaseAnswer extra={answer.extra} projections={answer.projections} anchorMonth={answer.anchorMonth} />
    case 'refusal':
      return <RefusalAnswer allocation={answer.allocation} emergencyGoalId={answer.emergencyGoalId} onGo={onGo} />
    case 'search':
      return <SearchAnswer results={answer.results} onGo={onGo} />
    case 'fallback':
      return (
        <ChatBubble side="received">
          <p>{stewardFallback(answer.query)}</p>
        </ChatBubble>
      )
  }
}

/* ── Spending (Figma 1266:14410) ──────────────────────────────────────────── */

function rangesOf(c: SpendingComparison): { now: string; before: string } {
  return {
    now: period(c.current.from, c.current.to, ref),
    before: period(c.previous.from, c.previous.to, ref),
  }
}

function ChangeRow({ change }: { change: CategoryChange }) {
  const category = categoryOf(change.category)
  const direction = change.delta > 0 ? 'up' : change.delta < 0 ? 'down' : 'flat'
  return (
    <Row
      mark={
        <IconObject color={category.hue} size="l">
          <Icon name={category.icon} size="l" />
        </IconObject>
      }
      title={category.label}
      sub={
        <TrendIndicator
          direction={direction}
          label={change.pct === null ? 'new' : formatPercentWhole(change.pct)}
        />
      }
      amount={money(change.current)}
      detail={<span className={`mvp-steward__delta mvp-steward__delta--${direction}`}>{change.delta === 0 ? money(0) : signedMoney(change.delta)}</span>}
    />
  )
}

function SpendingAnswer({ comparison: c }: { comparison: SpendingComparison | null }) {
  if (c === null) return <ChatBubble side="received"><p>No spending is recorded yet.</p></ChatBubble>
  const { now, before } = rangesOf(c)
  const increases = c.categories.filter((x) => x.delta > 0).slice(0, 3)
  return (
    <>
      <ChatBubble side="received">
        {c.pct === null ? (
          <p>
            You spent <Strong>{money(c.current.spent)}</Strong> from {now}. Nothing was spent from {before} to compare
            it with.
          </p>
        ) : c.direction === 'same' ? (
          <p>
            You spent <Strong>the same</Strong> as last month: {money(c.current.spent)} from {now} and from {before}.
          </p>
        ) : (
          <p>
            You spent <Strong>{`${formatPercentWhole(c.pct)} ${c.direction}`}</Strong> than last month:{' '}
            {money(c.current.spent)} from {now}, against {money(c.previous.spent)} from {before}.
          </p>
        )}
      </ChatBubble>
      {c.categories.length > 0 && (
        <ChatBubble side="received">
          {increases.length > 0 ? (
            <>
              <p>Your biggest increases are:</p>
              <Card>
                {increases.map((x) => (
                  <ChangeRow key={x.category} change={x} />
                ))}
              </Card>
            </>
          ) : (
            <>
              <p>No category went up between those dates:</p>
              <Card>
                {c.categories.map((x) => (
                  <ChangeRow key={x.category} change={x} />
                ))}
              </Card>
            </>
          )}
        </ChatBubble>
      )}
    </>
  )
}

/* ── "How do I reduce this?" — facts only (Decision 70's condition) ──────── */

function ReduceAnswer({
  comparison: c,
  onGo,
}: {
  comparison: SpendingComparison | null
  onGo: (target: StewardTarget | null) => void
}) {
  if (c === null) return <ChatBubble side="received"><p>No spending is recorded yet.</p></ChatBubble>
  const { now, before } = rangesOf(c)
  const rose = c.categories.filter((x) => x.delta > 0)
  return (
    <ChatBubble side="received">
      {rose.length > 0 ? (
        <>
          <p>
            These categories rose from {before} to {now}:
          </p>
          <Card>
            {rose.map((x) => (
              <ChangeRow key={x.category} change={x} />
            ))}
          </Card>
        </>
      ) : (
        <p>
          No category rose from {before} to {now}.
        </p>
      )}
      <p>
        Your budgets and what they cover are on the Budget tab.{' '}
        <BudgetsLink onGo={onGo} />
      </p>
    </ChatBubble>
  )
}

/** R116-18: a Steward link carries its real route as `href` (the DS default is
 *  "#"); the click is handled in-app, so the sheet's entry is replaced. */
function BudgetsLink({ onGo }: { onGo: (target: StewardTarget | null) => void }) {
  const target = { path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'budget' } }
  return (
    <Link
      label={STEWARD_BUDGETS_LINK}
      href={target.path}
      appearance="default"
      size="s"
      iconBefore={null}
      iconAfter={null}
      target="_self"
      onClick={(event) => {
        event.preventDefault()
        onGo(target)
      }}
    />
  )
}

/* ── This week ────────────────────────────────────────────────────────────── */

function WeekAnswer({ week }: { week: WindowSpending | null }) {
  if (week === null) return <ChatBubble side="received"><p>No spending is recorded yet.</p></ChatBubble>
  const range = period(week.window.from, week.window.to, ref)
  const top = week.categories[0]
  return (
    <ChatBubble side="received">
      {top === undefined ? (
        <p>Nothing was spent from {range}.</p>
      ) : (
        <>
          <p>
            Most of it went on <Strong>{categoryOf(top.category).label}</Strong>: {money(top.spent)} of the{' '}
            {money(week.window.spent)} you spent from {range}.
          </p>
          <Card>
            {week.categories.map((x) => {
              const category = categoryOf(x.category)
              return (
                <Row
                  key={x.category}
                  mark={
                    <IconObject color={category.hue} size="l">
                      <Icon name={category.icon} size="l" />
                    </IconObject>
                  }
                  title={category.label}
                  sub={<span className="mvp-steward__sub">{`${formatPercentWhole(x.share)} of the week`}</span>}
                  amount={money(x.spent)}
                />
              )
            })}
          </Card>
        </>
      )}
    </ChatBubble>
  )
}

/* ── Budgets (R116-8: each names its own period) ─────────────────────────── */

function BudgetAnswer({ budgets, onGo }: { budgets: BudgetSummaryRow[]; onGo: (t: StewardTarget | null) => void }) {
  return (
    <ChatBubble side="received">
      {budgets.length === 0 ? (
        <p>You have no budgets yet.</p>
      ) : (
        <>
          <p>Each budget, for its own dates:</p>
          <Card>
            {budgets.map((b) => (
              <Row
                key={b.id}
                title={b.name}
                sub={
                  <>
                    <span className="mvp-steward__sub">{period(b.from, b.to, ref)}</span>
                    <span className="mvp-steward__sub">{`Limit ${money(b.limit)}`}</span>
                  </>
                }
                amount={`${money(b.spent)} spent`}
                detail={<span className="mvp-steward__sub">{`${b.percentLeft}% left`}</span>}
              />
            ))}
          </Card>
        </>
      )}
      <p>
        <BudgetsLink onGo={onGo} />
      </p>
    </ChatBubble>
  )
}

/* ── Goals (R116-5) ───────────────────────────────────────────────────────── */

function rateText(p: GoalProjection): string {
  switch (p.rate.source) {
    case 'auto-save':
      return `your auto-save of ${money(p.rate.monthly)} a month`
    case 'average':
      return `your average of ${money(p.rate.monthly)} a month from ${formatMonthYear(p.rate.firstMonth)} to ${formatMonthYear(p.rate.lastMonth)}`
    case 'none':
      return ''
  }
}

function monthsText(n: number): string {
  return n === 1 ? '1 month' : `${n} months`
}

function GoalLine({ p, anchorMonth }: { p: GoalProjection; anchorMonth: string | null }) {
  const target = day(p.targetDate, ref)
  const from = anchorMonth ? formatMonthYear(anchorMonth) : ''
  if (p.remaining === 0) {
    return (
      <p>
        <Strong>{p.name}</Strong>: {money(p.savedAmount)} saved, the whole of its {money(p.targetAmount)}{' '}
        target.
      </p>
    )
  }
  if (p.rate.source === 'none') {
    return (
      <p>
        <Strong>{p.name}</Strong>: {money(p.remaining)} to go by {target}. Nothing was added from{' '}
        {formatMonthYear(p.rate.firstMonth)} to {formatMonthYear(p.rate.lastMonth)}, so there is no rate to project
        from.
      </p>
    )
  }
  return (
    <p>
      <Strong>{p.name}</Strong>: {money(p.remaining)} to go. At {rateText(p)}, that takes{' '}
      {monthsText(p.monthsNeeded!)} from {from}, {p.onTrack ? 'before' : 'after'} your {target} target.
    </p>
  )
}

function GoalsAnswer({ projections, anchorMonth }: { projections: GoalProjection[]; anchorMonth: string | null }) {
  return (
    <ChatBubble side="received">
      {projections.length === 0 ? (
        <p>You have no savings goals yet.</p>
      ) : (
        projections.map((p) => <GoalLine key={p.goalId} p={p} anchorMonth={anchorMonth} />)
      )}
    </ChatBubble>
  )
}

function IncreaseAnswer({
  extra,
  projections,
  anchorMonth,
}: {
  extra: number
  projections: { base: GoalProjection; withExtra: GoalProjection }[]
  anchorMonth: string | null
}) {
  const from = anchorMonth ? formatMonthYear(anchorMonth) : ''
  return (
    <ChatBubble side="received">
      {projections.length === 0 ? (
        <p>You have no savings goals yet.</p>
      ) : (
        <>
          <p>
            With {money(extra)} more a month, counting from {from}:
          </p>
          {projections.map(({ base, withExtra: p }) => (
            <p key={p.goalId}>
              <Strong>{p.name}</Strong>:{' '}
              {p.remaining === 0
                ? 'already reached.'
                : base.monthsNeeded === null
                  ? `${monthsText(p.monthsNeeded!)} on ${money(extra)} a month alone, ${p.onTrack ? 'before' : 'after'} your ${day(p.targetDate, ref)} target.`
                  : p.monthsNeeded === base.monthsNeeded
                    ? `still ${monthsText(base.monthsNeeded)}, ${p.onTrack ? 'before' : 'after'} your ${day(p.targetDate, ref)} target.`
                    : `${monthsText(p.monthsNeeded!)} instead of ${monthsText(base.monthsNeeded)}, ${p.onTrack ? 'before' : 'after'} your ${day(p.targetDate, ref)} target.`}
            </p>
          ))}
          <p className="mvp-steward__note">{STEWARD_ILLUSTRATION_NOTE}</p>
        </>
      )}
    </ChatBubble>
  )
}

/* ── The refusal (Figma 1266:14412, Decisions 72 and 73) ─────────────────── */

const ALLOCATION_HUES: Record<AllocationGroupId, ChartHue> = {
  'fixed-deposit': 'red',
  stocks: 'purple',
  crypto: 'blue',
  'unit-trust': 'cyan',
  cash: 'lime',
  prs: 'yellow',
  gold: 'orange',
  goals: 'teal',
}

function RefusalAnswer({
  allocation,
  emergencyGoalId,
  onGo,
}: {
  allocation: Allocation
  emergencyGoalId: string | null
  onGo: (target: StewardTarget | null) => void
}) {
  return (
    <ChatBubble side="received">
      <div className="mvp-steward__stack">
        <p>{STEWARD_REFUSAL}</p>
        <Card dense>
          <div className="mvp-steward__allocation-head">
            <Label label={STEWARD_ALLOCATION_LABEL} tone="subtle" />
            <Label label={money(allocation.total)} />
          </div>
          <div className="mvp-steward__donut">
            <DonutChart
              segments={allocation.slices.map((s) => ({
                id: s.id,
                label: s.label,
                value: s.value,
                color: ALLOCATION_HUES[s.id],
              }))}
              summary={`Current allocation, ${money(allocation.total)}`}
            />
          </div>
          <ul className="mvp-steward__legend">
            {allocation.slices.map((s) => (
              <li key={s.id} className="mvp-steward__legend-row">
                <IconObject color={ALLOCATION_HUES[s.id]} size="xs" />
                <span className="mvp-steward__legend-name type-body-caption-semibold">{`${s.label}:`}</span>
                <span className="mvp-steward__legend-value type-body-caption-semibold">
                  {formatPercentTenth(s.share)}
                  <span className="mvp-steward__legend-dot"> • </span>
                  {money(s.value)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <div className="mvp-steward__ideas">
          <Label label={STEWARD_IDEAS_LABEL} tone="subtle" />
          {emergencyGoalId !== null && (
            <ListRow
              title={STEWARD_IDEA_EMERGENCY.title}
              subtitle={STEWARD_IDEA_EMERGENCY.subtitle}
              onClick={() => onGo({ path: `/finance/plans/goals/${emergencyGoalId}` })}
            />
          )}
          <ListRow
            title={STEWARD_IDEA_ACADEMY}
            isLink
            onClick={() => onGo({ path: '/academy', state: { [ACADEMY_TAB_STATE_KEY]: 'wealth-wisdom' } })}
          />
          {/* Decision 73 = X: a sentence, never a control. */}
          <p className="mvp-steward__adviser type-body-caption">{STEWARD_ADVISER_LINE}</p>
        </div>
      </div>
    </ChatBubble>
  )
}

/* ── Search (Figma 1266:14411) ────────────────────────────────────────────── */

function walletHoldingId(holdings: Holding[], walletId: string): string | null {
  const h = holdings.find((x) => x.type === 'crypto-wallet' && x.walletId === walletId)
  return h ? h.id : null
}

function helpTarget(destination: AcademyDestination | null): StewardTarget | null {
  return destination === null ? null : destinationTarget(destination)
}

function SearchAnswer({ results, onGo }: { results: StewardSearchResults; onGo: (t: StewardTarget | null) => void }) {
  const { holdings } = useAccounts()
  return (
    <ChatBubble side="received">
      <div className="mvp-steward__stack">
        <p>{STEWARD_SEARCH_INTRO}</p>
        {results.transactions.length > 0 && (
          <SearchGroup label={STEWARD_SEARCH_GROUPS.transactions}>
            {results.transactions.map((hit) => (
              <Row
                key={hit.merchant}
                tile
                mark={<TransactionMark mark={hit.latest.logo} size="s" />}
                title={hit.merchant}
                sub={<span className="mvp-steward__sub">{formatTimestamp(hit.latest.occurredAt, ref)}</span>}
                amount={signedMoney(hit.latest.amount)}
                onClick={() =>
                  onGo({
                    path: '/finance',
                    state: { [FINANCE_TAB_STATE_KEY]: 'transactions', [OPEN_TRANSACTION_STATE_KEY]: hit.latest.id },
                  })
                }
              />
            ))}
          </SearchGroup>
        )}
        {results.crypto.length > 0 && (
          <SearchGroup label={STEWARD_SEARCH_GROUPS.crypto}>
            {results.crypto.map(({ holding }) => {
              const id = walletHoldingId(holdings, holding.walletId)
              return (
                <Row
                  key={holding.id}
                  tile
                  mark={<Logo name={holding.logo} size="s" />}
                  title={holding.name}
                  sub={
                    <span className="mvp-steward__sub">
                      {formatQuantity(holding.quantity, holding.quantityDecimals, holding.symbol)}
                    </span>
                  }
                  amount={money(holding.valueMyr)}
                  detail={
                    holding.changePct !== 0 ? (
                      <TrendIndicator direction={trendOf(holding.changePct)} label={formatTrendPercent(holding.changePct)} />
                    ) : undefined
                  }
                  onClick={() => onGo(id ? { path: `/finance/holding/${id}` } : null)}
                />
              )
            })}
          </SearchGroup>
        )}
        {results.stocks.length > 0 && (
          <SearchGroup label={STEWARD_SEARCH_GROUPS.stocks}>
            {results.stocks.map(({ line }) => (
              <Row
                key={line.id}
                tile
                mark={
                  <IconObject color="green" size="l">
                    <Icon name="icon_stocks" size="l" />
                  </IconObject>
                }
                title={line.name}
                sub={<span className="mvp-steward__sub">{line.symbol ?? ''}</span>}
                amount={money(line.valueMyr)}
                onClick={() => onGo({ path: `/finance/holding/${line.holdingId}` })}
              />
            ))}
          </SearchGroup>
        )}
        {results.help.length > 0 && (
          <SearchGroup label={STEWARD_SEARCH_GROUPS.help}>
            {results.help.map((hit) => (
              <ListRow key={hit.id} title={hit.label} isLink onClick={() => onGo(helpTarget(hit.destination))} />
            ))}
          </SearchGroup>
        )}
      </div>
    </ChatBubble>
  )
}

function SearchGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mvp-steward__search-group">
      <Label label={label} tone="subtle" />
      {children}
    </div>
  )
}

/* ── Suggestion chips ──────────────────────────────────────────────────────
   Below the reply, hugging, at the end, as one named group. Figma `1266:14410`
   draws them outline; Decision 76 = B (Gate 117) overrides that with the
   welcome's tinted blue, which reads on both themes. */

function Suggestion({ label, onClick }: { label: string; onClick: () => void }) {
  return <PromptChip label={label} variant="tinted" tint="blue" onClick={onClick} />
}

function Suggestions({
  answer,
  onAsk,
  onExtra,
  onGo,
}: {
  answer: StewardAnswer
  onAsk: (intent: (typeof STEWARD_QUESTIONS)[number]['intent']) => void
  onExtra: (extra: number, label: string) => void
  onGo: (target: StewardTarget | null) => void
}) {
  const viewTransactions = (
    <Suggestion
      key="view"
      label={STEWARD_VIEW_TRANSACTIONS}
      onClick={() => onGo({ path: '/finance', state: { [FINANCE_TAB_STATE_KEY]: 'transactions' } })}
    />
  )
  let chips: ReactNode[] = []
  if (answer.kind === 'spending') {
    chips = [
      viewTransactions,
      <Suggestion
        key="reduce"
        label={STEWARD_REDUCE_QUESTION.label}
        onClick={() => onAsk(STEWARD_REDUCE_QUESTION.intent)}
      />,
    ]
  } else if (answer.kind === 'week' || answer.kind === 'reduce') {
    chips = [viewTransactions]
  } else if (answer.kind === 'goals' && answer.projections.length > 0) {
    const q5 = STEWARD_QUESTIONS.find((q) => q.intent === 'increase-savings')!
    chips = [<Suggestion key="q5" label={q5.label} onClick={() => onAsk(q5.intent)} />]
  } else if (answer.kind === 'increase-options' || answer.kind === 'increase') {
    chips = STEWARD_EXTRA_AMOUNTS.map((amount) => {
      const label = `+${money(amount)} a month`
      return <Suggestion key={amount} label={label} onClick={() => onExtra(amount, label)} />
    })
  } else if (answer.kind === 'fallback') {
    chips = STEWARD_QUESTIONS.map((q) => <Suggestion key={q.intent} label={q.label} onClick={() => onAsk(q.intent)} />)
  }
  if (chips.length === 0) return null
  return (
    <div className="mvp-steward__follow-ups" role="group" aria-label={STEWARD_SUGGESTIONS_LABEL}>
      {chips}
    </div>
  )
}

/* ── Shared parts ─────────────────────────────────────────────────────────── */

/** The white inner card of Figma 1266:14410 / 14412 (surface/page, radius md,
 *  padding 8). `dense` is the refusal's 8 gap; otherwise the answer's 16. */
function Card({ children, dense }: { children: ReactNode; dense?: boolean }) {
  return <div className={['mvp-steward__card', dense && 'mvp-steward__card--dense'].filter(Boolean).join(' ')}>{children}</div>
}

/**
 * One row of an answer — Figma's detached `list/chart legend` (1266:14410,
 * 1266:14411): a 32px mark, a semibold title over a sub-line, and a right
 * column of an amount over a detail. Composition of DS parts; it adds no
 * appearance a DS component owns. `tile` is the search result's own surface.
 */
function Row({
  mark,
  title,
  sub,
  amount,
  detail,
  tile,
  onClick,
}: {
  mark?: ReactNode
  title: string
  sub?: ReactNode
  amount: string
  detail?: ReactNode
  tile?: boolean
  onClick?: () => void
}) {
  const body = (
    <>
      {mark && <span className="mvp-steward__row-mark">{mark}</span>}
      <span className="mvp-steward__row-text">
        <span className="mvp-steward__row-title type-body-sm-semibold">{title}</span>
        {sub}
      </span>
      <span className="mvp-steward__row-trailing">
        <span className="mvp-steward__row-amount type-body-sm-semibold">{amount}</span>
        {detail}
      </span>
    </>
  )
  const className = ['mvp-steward__row', tile && 'mvp-steward__row--tile'].filter(Boolean).join(' ')
  return onClick ? (
    <button type="button" className={className} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  )
}

/** Figma's detached `Item/list` (1266:14412): a bordered row with a chevron. */
function ListRow({
  title,
  subtitle,
  isLink,
  onClick,
}: {
  title: string
  subtitle?: string
  isLink?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={['mvp-steward__list-row', isLink && 'mvp-steward__list-row--link'].filter(Boolean).join(' ')}
      onClick={onClick}
    >
      <span className="mvp-steward__list-text">
        <span className="mvp-steward__list-title type-body-caption-medium">{title}</span>
        {subtitle && <span className="mvp-steward__list-subtitle type-body-caption">{subtitle}</span>}
      </span>
      <Icon name="chevron_right" size="m" />
    </button>
  )
}

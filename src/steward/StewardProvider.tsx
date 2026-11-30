import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAccounts } from '../accounts/AccountsProvider'
import { useBudgets } from '../budgets/BudgetsProvider'
import type { StewardIntent } from '../data/steward'
import {
  answerExtra,
  answerIntent,
  answerText,
  questionLabel,
  type StewardData,
  type StewardTurn,
} from './answers'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE THREAD HOLDER — Decision 66 = H (Gate 116).
 *
 * ONE APP-LEVEL, IN-MEMORY HOLDER, above the router: the conversation survives
 * navigation and closing the sheet, and a reload clears it. Nothing is stored —
 * no schema change, no tester reset, nothing typed is saved. It holds records
 * and three writers, exactly like the other providers; the answers themselves
 * are built by the pure `answers.ts`.
 * ─────────────────────────────────────────────────────────────────────────────
 */
interface StewardContextValue {
  turns: StewardTurn[]
  /** A chip: the question's own label is the sent bubble. */
  askIntent: (intent: StewardIntent) => void
  /** Typed text: matched, searched, or the fallback. Empty text sends nothing. */
  askText: (text: string) => void
  /** Q5's amount chips: `label` is the sent bubble. */
  askExtra: (extra: number, label: string) => void
}

const StewardContext = createContext<StewardContextValue | null>(null)

export function StewardProvider({ children }: { children: ReactNode }) {
  const { transactions, goals, holdings, cryptoHoldings } = useAccounts()
  const { budgets } = useBudgets()
  const [turns, setTurns] = useState<StewardTurn[]>([])
  // A counter, not a uuid: a turn's id only orders and keys the thread.
  const next = useRef(1)

  const data = useMemo<StewardData>(
    () => ({ transactions, budgets, goals, holdings, cryptoHoldings }),
    [transactions, budgets, goals, holdings, cryptoHoldings],
  )

  const push = useCallback((question: string, answer: StewardTurn['answer']) => {
    const id = next.current++
    setTurns((current) => [...current, { id, question, answer }])
  }, [])

  const askIntent = useCallback(
    (intent: StewardIntent) => push(questionLabel(intent), answerIntent(intent, data)),
    [push, data],
  )
  const askText = useCallback(
    (text: string) => {
      const question = text.trim()
      if (question === '') return
      push(question, answerText(question, data))
    },
    [push, data],
  )
  const askExtra = useCallback(
    (extra: number, label: string) => push(label, answerExtra(extra, data)),
    [push, data],
  )

  const value = useMemo(() => ({ turns, askIntent, askText, askExtra }), [turns, askIntent, askText, askExtra])
  return <StewardContext.Provider value={value}>{children}</StewardContext.Provider>
}

export function useSteward(): StewardContextValue {
  const value = useContext(StewardContext)
  if (!value) throw new Error('useSteward must be used inside <StewardProvider>')
  return value
}

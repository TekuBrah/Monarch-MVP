import {
  Button,
  CodeInput,
  ElementWrapper,
  Field,
  HeaderDefault,
  Icon,
  Logo,
  OptionList,
  Select,
  StatusBar,
} from '@monarch/design-system'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ThemeChoice } from '../components/ThemeChoice'
import { illustrationUrl } from '../config/media'
import { formatDayMonthYear } from '../data/format'
import { PROFILE } from '../data/profile'
import { usePickerFocus } from '../flows/finance/usePickerFocus'
import { COPY } from './onboardingCopy'
import { markOnboarded } from './onboardingFlag'
import {
  CODE_LENGTH,
  DEMO_PASSWORD,
  STEP_PROGRESS,
  TOTAL_STEPS,
  WELCOME_PATH,
  codeProblem,
  finishDelta,
  historyIndex,
  nextStep,
  startOf,
  stepOf,
  viewOf,
  type CodeProblem,
  type StepId,
  type WelcomeState,
} from './onboardingSteps'
import LogoMonarch from './logo_monarch_L.svg?react'
import './onboarding.css'

/**
 * ─────────────────────────── FLOW 12, THE WELCOME — Gate 120 ───────────────────────────
 *
 * Figma section `1266:14345`, `_01`–`_09` (`_10`, permissions, is not built:
 * Decision 85 = U). Decision 77 = B: a CLEARLY LABELLED DEMO SIGN-UP. Every
 * field is pre-filled with the demo persona (`data/profile.ts`), every sign-up
 * step says "Demo: nothing you enter here is saved or sent", and nothing typed
 * is stored: the draft lives in this component and is gone when it unmounts
 * (R120-4) — on Finish, Skip, Log In, or any way out of `/welcome`.
 *
 * ONE ROUTE, A HISTORY ENTRY PER STEP (R120-3). Next pushes `/welcome` with the
 * next step in location state; Back goes back one entry (decided on
 * `history.state.idx`, never `location.key`). The welcome itself is the first
 * entry the guard lands on and draws no back arrow.
 *
 * FINISHING NEVER LEAVES THE WELCOME BEHIND BACK. Finish Setup, Skip and Log In
 * mark the device done, go back to the welcome's own entry and REPLACE it with
 * `/` (the Gate 101 `next()` shape), so Back from Home never re-enters it.
 *
 * A REPLAY IS THE SAME SCREEN, PUSHED OVER SETTINGS (R120-1 as amended). The
 * device stays done throughout, so nothing here knows it is a replay: Back from
 * the welcome returns to Settings, and finishing replaces the welcome's entry
 * with Home, leaving Settings behind it. Clearing the flag for a replay made the
 * guard send every route back here, so Back left the app instead.
 *
 * Focus moves to each step's heading when the step changes (R120-5); the step
 * bar is the DS `ProgressStepper` ("Step X of 6").
 */
type Draft = { name: string; address: string; phone: string; email: string; code: string }

const initialDraft = (): Draft => ({
  name: PROFILE.fullName,
  address: PROFILE.address,
  phone: PROFILE.phone,
  email: PROFILE.email,
  code: '',
})

export function OnboardingScreen() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as WelcomeState | null
  const step = stepOf(state)
  const view = viewOf(state)

  // The session-only draft (R120-4). Never written anywhere.
  const [draft, setDraftState] = useState<Draft>(initialDraft)
  const setDraft = (change: Partial<Draft>) => setDraftState((d) => ({ ...d, ...change }))
  const [codeError, setCodeError] = useState<CodeProblem>(null)
  const [revealed, setRevealed] = useState({ password: false, confirm: false })
  const [leaving, setLeaving] = useState(false)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const codeId = useId()
  const themeLabelId = useId()
  const picking = usePickerFocus(view === 'country-picker')

  // Focus the step's heading when the STEP changes (R120-5), never on mount: a
  // screen that just loaded keeps the platform's own focus, like every other.
  // Gate 123 (R123-12, proposed): keyed on the step VALUE, not a first-run flag.
  // StrictMode runs a mount effect twice, and the flag read the second run as a
  // step change, so on the dev server a first load focused the heading (Gate 120's
  // K2) — and the guard's redirect to the welcome looked like a focus move.
  const shownStep = useRef<StepId | null>(null)
  useEffect(() => {
    const previous = shownStep.current
    shownStep.current = step
    if (previous === null || previous === step) return
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [step])

  // The second half of finishing from a step: once back on the welcome's own
  // entry, replace it with Home.
  useEffect(() => {
    if (leaving && step === 'welcome') navigate('/', { replace: true })
  }, [leaving, step, navigate])

  if (leaving) return null

  const idx = historyIndex()
  const start = startOf(state, idx)

  const go = (next: StepId) =>
    navigate(WELCOME_PATH, {
      state: { onboardingStep: next, onboardingStart: start } satisfies WelcomeState,
    })

  const advance = () => {
    const next = nextStep(step)
    if (next) go(next)
    else finish()
  }

  const back = () => {
    if (idx > 0) navigate(-1)
    else navigate(WELCOME_PATH, { replace: true, state: null })
  }

  // Finish Setup, Skip and Log In (Decisions 81 = L, 82 = N).
  function finish() {
    markOnboarded()
    const delta = finishDelta(start, idx)
    if (delta === 0) {
      navigate('/', { replace: true })
    } else {
      setLeaving(true)
      navigate(delta)
    }
  }

  const heading = (text: string, id?: string) => (
    <h1 ref={headingRef} id={id} tabIndex={-1} className="mvp-onboarding__title type-header-h4">
      {text}
    </h1>
  )

  // ── The welcome, `_01` ─────────────────────────────────────────────────────
  if (step === 'welcome') {
    return (
      <div className="mvp-onboarding mvp-welcome">
        <StatusBar mode="Dark" time="9:41" />
        <div className="mvp-welcome__brand">
          {/* Figma `logo_monarch_L`, 150 x 150: Teku's export, mark and wordmark.
              Inline so its `currentColor` takes the container's token (the DS
              icon pattern); an <img> could not. */}
          <div className="mvp-welcome__logo">
            <LogoMonarch role="img" aria-label={COPY.welcome.logoAlt} focusable="false" />
          </div>
          <div className="mvp-welcome__words">
            <h1 ref={headingRef} tabIndex={-1} className="mvp-welcome__headline type-header-h5">
              {COPY.welcome.headline}
            </h1>
            <p className="mvp-welcome__tagline type-body-m-medium">{COPY.welcome.tagline}</p>
          </div>
        </div>
        {/* The DS's on-colour buttons: white with blue text, and a white outline
            (Figma `_01`), by scoping the dark theme to this group (R108-8). */}
        <div className="mvp-welcome__actions mvp-column" data-theme="dark">
          <Button variant="primary" size="l" label={COPY.welcome.signUp} onClick={() => go('country')} />
          <Button variant="secondary" size="l" label={COPY.welcome.logIn} onClick={finish} />
          <p className="mvp-welcome__demo type-body-caption">{COPY.welcome.demoLine}</p>
        </div>
      </div>
    )
  }

  // ── The country list, pushed over the country step ─────────────────────────
  if (view === 'country-picker') {
    return (
      <div className="mvp-onboarding">
        <StatusBar mode="Light" time="9:41" />
        <HeaderDefault
          title={COPY.country.pickerTitle}
          titleAs="h1"
          subtitle={COPY.country.pickerSubtitle}
          onBack={() => navigate(-1)}
        />
        <div ref={picking.picker} className="mvp-onboarding__picker">
          <OptionList
            selectionMode="single"
            ariaLabel={COPY.country.pickerSubtitle}
            options={[{ id: 'MY', label: COPY.country.value }]}
            value={['MY']}
            onChange={() => {}}
            onDismiss={() => navigate(-1)}
          />
        </div>
      </div>
    )
  }

  const header = (
    <>
      <StatusBar mode="Light" time="9:41" />
      {/* `hasSubtitle={false}` IS LOAD-BEARING: the DS defaults it to true with
          the literal "Subtitle" (the omitted-prop trap). */}
      <HeaderDefault
        isProgressStepper
        hasSubtitle={false}
        totalSteps={TOTAL_STEPS}
        currentStep={STEP_PROGRESS[step]}
        actionLabel={COPY.skip}
        onAction={finish}
        onBack={back}
      />
    </>
  )

  const demoLine = <p className="mvp-onboarding__demo type-body-sm">{COPY.demoLine}</p>

  const page = (title: string, body: string, content: ReactNode, action: ReactNode, opts?: { demo?: boolean; titleId?: string }) => (
    <div className="mvp-onboarding" data-step={step}>
      {header}
      <div className="mvp-onboarding__body mvp-column">
        <div className="mvp-onboarding__intro">
          {heading(title, opts?.titleId)}
          <p className="mvp-onboarding__lede type-body-m">{body}</p>
          {opts?.demo !== false && demoLine}
        </div>
        {content}
      </div>
      <div className="mvp-onboarding__actions mvp-column">{action}</div>
    </div>
  )

  const nextButton = (onClick: () => void = advance, label: string = COPY.next) => (
    <Button variant="primary" size="l" label={label} onClick={onClick} />
  )

  switch (step) {
    // `_02`
    case 'country':
      return page(
        COPY.country.title,
        COPY.country.body,
        <div ref={picking.trigger} className="mvp-onboarding__fields">
          <Select
            label={COPY.country.label}
            sizing="fill"
            searchable={false}
            value={COPY.country.value}
            isOpen={false}
            onOpenChange={(open) =>
              open &&
              navigate(WELCOME_PATH, {
                state: { onboardingStep: 'country', onboardingStart: start, onboardingView: 'country-picker' } satisfies WelcomeState,
              })
            }
          />
        </div>,
        nextButton(),
      )

    // `_03`
    case 'scan':
      return page(
        COPY.scan.title,
        COPY.scan.body,
        <div className="mvp-onboarding__scan">
          <div className="mvp-onboarding__card-art">
            <img src={illustrationUrl('sample-id-card.svg')} alt="" />
          </div>
          <ul className="mvp-onboarding__tips">
            {COPY.scan.tips.map((tip) => (
              <li key={tip} className="mvp-onboarding__tip type-body-m">
                <Icon name="check" size="l" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>,
        nextButton(),
      )

    // `_04`: a still sample scan (Decision 87 = Y). No camera, nothing captured.
    case 'sample':
      return (
        <div className="mvp-onboarding mvp-onboarding--sample" data-step={step}>
          {header}
          <div className="mvp-sample">
            <h1 ref={headingRef} tabIndex={-1} className="mvp-sample__title type-header-h5">
              {COPY.sample.title}
            </h1>
            <div className="mvp-sample__frame">
              {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
                <span key={c} className={`mvp-sample__corner mvp-sample__corner--${c}`} aria-hidden="true" />
              ))}
              <img className="mvp-sample__card" src={illustrationUrl('sample-id-card.svg')} alt="" />
            </div>
            <p className="mvp-sample__hint type-body-sm-medium">{COPY.sample.hint}</p>
            <p className="mvp-sample__demo type-body-sm">{COPY.demoLine}</p>
          </div>
          <div className="mvp-sample__bar">
            <button type="button" className="mvp-sample__shutter" aria-label={COPY.sample.shutter} onClick={advance}>
              <span className="mvp-sample__shutter-dot" />
            </button>
          </div>
        </div>
      )

    // `_05`
    case 'details':
      return page(
        COPY.details.title,
        COPY.details.body,
        <div className="mvp-onboarding__fields">
          <Field label={COPY.details.name} name="name" sizing="fill" autoComplete="off" value={draft.name} onChange={(v) => setDraft({ name: v })} />
          <Field label={COPY.details.idNumber} name="idNumber" sizing="fill" isReadOnly value={PROFILE.idNumber} />
          <Field label={COPY.details.gender} name="gender" sizing="fill" isReadOnly value={PROFILE.gender} />
          <Field label={COPY.details.dateOfBirth} name="dateOfBirth" sizing="fill" isReadOnly value={formatDayMonthYear(PROFILE.dateOfBirth)} />
          <Field label={COPY.details.address} name="address" sizing="fill" autoComplete="off" value={draft.address} onChange={(v) => setDraft({ address: v })} />
        </div>,
        nextButton(),
      )

    // `_06`
    case 'contact':
      return page(
        COPY.contact.title,
        COPY.contact.body,
        <div className="mvp-onboarding__fields">
          <Field
            label={COPY.contact.phone}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            sizing="fill"
            value={draft.phone}
            onChange={(v) => setDraft({ phone: v })}
            helper={COPY.contact.phoneHelper}
            leadingIcon={
              <ElementWrapper size="m">
                <Logo name="flag" size="xs" />
              </ElementWrapper>
            }
          />
          <Field
            label={COPY.contact.email}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="off"
            sizing="fill"
            value={draft.email}
            onChange={(v) => setDraft({ email: v })}
            helper={COPY.contact.emailHelper}
          />
        </div>,
        nextButton(),
      )

    // `_07` (R120-11): the DS `CodeInput`, named by the heading. Next decides;
    // a wrong full code also says so the moment it is complete.
    case 'code': {
      const message = codeError === 'wrong' ? COPY.code.wrong : codeError === 'incomplete' ? COPY.code.incomplete : undefined
      const submit = () => {
        const problem = codeProblem(draft.code)
        setCodeError(problem)
        if (problem) {
          document.querySelector<HTMLInputElement>('.mvp-onboarding .mn-code-input__input')?.focus()
          return
        }
        advance()
      }
      return page(
        COPY.code.title,
        COPY.code.body,
        <div className="mvp-onboarding__fields">
          <CodeInput
            ariaLabelledBy={codeId}
            name="code"
            length={CODE_LENGTH}
            value={draft.code}
            onChange={(v) => {
              setDraft({ code: v })
              if (codeError) setCodeError(null)
            }}
            onComplete={(v) => setCodeError(codeProblem(v))}
            helper={COPY.code.helper}
            error={message}
            isInvalid={message !== undefined}
          />
        </div>,
        nextButton(submit),
        { titleId: codeId },
      )
    }

    // `_08` (R120-12): the fixed demo password, read-only, with a reveal.
    case 'password':
      return page(
        COPY.password.title,
        COPY.password.body,
        <div className="mvp-onboarding__fields">
          {(['password', 'confirm'] as const).map((which) => (
            <Field
              key={which}
              label={which === 'password' ? COPY.password.password : COPY.password.confirm}
              name={which}
              type={revealed[which] ? 'text' : 'password'}
              sizing="fill"
              isReadOnly
              autoComplete="off"
              value={DEMO_PASSWORD}
              trailingAction={{
                icon: revealed[which] ? 'visibility_off' : 'visibility',
                label: COPY.password.reveal,
                isPressed: revealed[which],
                onClick: () => setRevealed((r) => ({ ...r, [which]: !r[which] })),
              }}
            />
          ))}
        </div>,
        nextButton(),
      )

    // `_09` (Decisions 83 = P, 84 = S, 85 = U): the theme only, then finish.
    case 'appearance':
      return page(
        COPY.appearance.title,
        COPY.appearance.body,
        <section className="mvp-onboarding__card" aria-labelledby={themeLabelId}>
          <h2 id={themeLabelId} className="mvp-onboarding__card-label type-body-sm-semibold">
            {COPY.appearance.card}
          </h2>
          <ThemeChoice labelledBy={themeLabelId} name="onboarding-theme" />
        </section>,
        nextButton(finish, COPY.appearance.finish),
        { demo: false },
      )
  }
}

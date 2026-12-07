import { Radio } from '@monarch/design-system'
import { useTheme } from '../theme/ThemeProvider'
import type { ThemePreference } from '../theme/themePreference'
import './ThemeChoice.css'

/**
 * ─────────────────────── LIGHT / DARK / SYSTEM — Gate 120 ───────────────────────
 *
 * Decision 83 = P: the theme is chosen in the drawn three-tile shape of
 * Onboarding_09's "Contrast/Theme" card (Figma `I1266:14353;892:8440`), on the
 * welcome's last step AND in Settings (R120-8), so the two places that set the
 * same preference look the same. Figma's three tiles are Standard / Dimmed /
 * High Contrast; the app has two themes and a System choice, so the labels and
 * the artwork are this app's (a recorded divergence).
 *
 * DS `Radio layout="tile"` with `media` (v2.19.0, R119-2): the ring on the
 * artwork, the label turning primary, whole-tile keyboard focus. Grouping is the
 * consumer's (R119-2): a `role="radiogroup"` named by the visible heading, the
 * three radios sharing one `name`, so the arrow keys move between them.
 *
 * A CHOICE APPLIES AT ONCE and is stored at once (`ThemeProvider.setPreference`):
 * it is a device preference, not part of the welcome's discarded draft.
 *
 * THE ARTWORK IS COMPOSED HERE, FROM RAW `--brand-*` TOKENS, ON PURPOSE. A light
 * preview must look light while the app is dark, and the DS's light values live
 * on bare `:root` — a subtree can be stamped into dark but never back out of it
 * (see `ThemeProvider`). So the mapped tokens cannot draw "light" inside a dark
 * page; the brand ramp can (the `.mvp-home__header-bg` precedent). Each preview
 * restates the two themes' page, surface, border and primary values from the
 * ramp the mapped tokens resolve to.
 */
const CHOICES: { id: ThemePreference; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
]

function Screen({ tone }: { tone: 'light' | 'dark' }) {
  return (
    <span className={`mvp-theme-preview__screen mvp-theme-preview__screen--${tone}`}>
      <span className="mvp-theme-preview__hero">
        <span className="mvp-theme-preview__bar" />
      </span>
      <span className="mvp-theme-preview__cards">
        <span className="mvp-theme-preview__card">
          <span className="mvp-theme-preview__bar mvp-theme-preview__bar--short" />
        </span>
        <span className="mvp-theme-preview__card">
          <span className="mvp-theme-preview__bar mvp-theme-preview__bar--short" />
        </span>
      </span>
      <span className="mvp-theme-preview__buttons">
        <span className="mvp-theme-preview__button mvp-theme-preview__button--fill" />
        <span className="mvp-theme-preview__button mvp-theme-preview__button--line" />
      </span>
    </span>
  )
}

/** The 86 x 135.39 artwork Figma draws above each tile's radio. */
function Preview({ id }: { id: ThemePreference }) {
  if (id === 'system') {
    // Half light, half dark: the same screen twice, each clipped to its half.
    return (
      <span className="mvp-theme-preview mvp-theme-preview--system">
        <Screen tone="light" />
        <Screen tone="dark" />
      </span>
    )
  }
  return (
    <span className="mvp-theme-preview">
      <Screen tone={id} />
    </span>
  )
}

export function ThemeChoice({ labelledBy, name }: { labelledBy: string; name: string }) {
  const { preference, setPreference } = useTheme()
  return (
    <div className="mvp-theme-choice" role="radiogroup" aria-labelledby={labelledBy}>
      {CHOICES.map((c) => (
        <Radio
          key={c.id}
          layout="tile"
          name={name}
          value={c.id}
          label={c.label}
          media={<Preview id={c.id} />}
          isChecked={preference === c.id}
          onChange={(checked) => checked && setPreference(c.id)}
        />
      ))}
    </div>
  )
}

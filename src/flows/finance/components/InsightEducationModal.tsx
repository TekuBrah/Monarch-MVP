import { Button, Divider, Icon, IconObject, Modal } from '@monarch/design-system'

import { SAVING_NOT_DONE, savingExplained } from '../../../data/insights'
import type { Commitment, CommitmentOffer } from '../../../data/types'

/**
 * -----------------------------------------------------------------------------
 * FLOW 11 - THE SMART-INSIGHT EDUCATION PANEL, Figma `1266:14342` (Gate 80).
 *
 * A SECOND `Modal` STACKED OVER THE INSIGHT, NOT A SWAP. The frame draws TWO
 * `Modal` nodes: the insight panel is still there, behind a second `Blanket`.
 * That is why the screen holds two booleans rather than one `view` enum, and
 * why the walk state declares `opens: ['Savings insight']` with
 * `dialogs: ['Savings insight', 'How this saving was found']` - the Gate 50-A
 * split for exactly this shape.
 *
 * THE WORDS ARE NOT FIGMA'S (Decision 61, R127-1; Gate 127). The frame draws
 * "Smart Savings Insights" over "How Monarch finds ways to save on bills".
 * Nothing smart is behind it: one stored offer, and arithmetic on two prices. So
 * the title names the one saving and the line under it says what was compared.
 *
 * THE BODY IS TRUE TOO SINCE GATE 128 (G112, R128-6). The frame says "Monarch
 * reviews your recurring bills" and lists "Publicly available promotions"; neither
 * happens. The upper list is now the comparison itself, computed from the two
 * records, and the lower one names what the figure leaves out: a contract or a
 * switching fee, and every other offer. The words live in `src/data/insights.ts`.
 *
 * ITS GEOMETRY IS A MODAL for the same reason the insight's is: the inner node
 * is named "Bottom Sheet" and sits at x=16, 343 wide, all corners rounded.
 *
 * ------------------------------- THE HERO -----------------------------------
 *
 * TEKU'S DECISION 1 = B, 1 OCTOBER 2026. Figma draws a 43x43 multi-colour spot
 * illustration - a yellow bulb with a blue sparkle - as a RAW FRAME, not a
 * component instance, and the DS ships no multi-colour illustration anywhere.
 * It does ship this exact MARK as `icon_aiinsights`, single-colour, and it
 * expresses "AI" with a blue-to-violet gradient on `IconObject color="ai"`.
 *
 * SO THE HERO IS THAT GLYPH IN THAT GRADIENT BADGE, AND NO GRADIENT IS WRITTEN
 * HERE. `color="ai"` paints `--brand-blue-400 -> --brand-blue-500 ->
 * --brand-violet-500` from the DS's own rule - the identical token sequence the
 * Steward FAB and the promotion banner use, which is the condition Teku set:
 * read from the DS, never hand-mixed, or the three AI surfaces drift.
 *
 * THE DIVERGENCE IS RECORDED RATHER THAN HIDDEN: a 40px gradient badge where
 * Figma draws a free-standing 43px yellow bulb. 43 is not a ramp step; `xxl` is
 * 56 and `xl` is 40, and 40 is the nearer.
 *
 * ------------------------------ THE CARD ------------------------------------
 *
 * The bordered list is MVP CSS, not a DS component: Figma's own node is a plain
 * frame named "Text area" with a 1px `border/subtlest/default`, 8px radius and
 * 12/16 padding - no component, no bindings beyond those three. The check and
 * cross badges ARE components: 16px `IconObject`s, square, on `Blue/400` and
 * `Red/400`, which are `color="blue"` and `color="red"` (the DS resolves both
 * to `--brand-<hue>-400`) at `size="xs"` (`--brand-scale-400` = 16). At xs the
 * DS's square radius is `--brand-scale-100` = 4, which is Figma's
 * `Border Radius/sm`.
 * -----------------------------------------------------------------------------
 */

export function InsightEducationModal({
  commitment,
  offer,
  onClose,
}: {
  commitment: Commitment
  offer: CommitmentOffer
  onClose: () => void
}) {
  const { why, compared } = savingExplained(commitment, offer)

  return (
    <Modal
      isOpen
      onClose={onClose}
      /*
        NO HEADER TITLE, WHICH IS WHAT FIGMA DRAWS. `1266:14342` puts only the
        close control in the header row and the title BELOW the hero glyph, at
        `header/h6` (20/24) and centred - where the insight panel beside it does
        carry a header title. So the two modals differ, correctly.

        `ariaLabel` CARRIES THE ACCESSIBLE NAME INSTEAD. `Modal` wires
        `aria-labelledby` to its header heading when there is one and falls back
        to `aria-label`, which is also the order `readOpenDialogs` reads in the
        harness - so the walk state still names this dialog "How this saving
        was found" with nothing in the header to read it from.
      */
      ariaLabel="How this saving was found"
      className="mvp-education-modal"
      footer={
        <Button variant="primary" size="l" label="Got it" onClick={onClose} />
      }
    >
      <div className="mvp-education">
        <div className="mvp-education__hero">
          <IconObject color="ai" size="xl" shape="circle">
            <Icon name="icon_aiinsights" size="m" />
          </IconObject>
          {/*
            THE TITLE LIVES HERE, NOT IN THE HEADER - see the `ariaLabel` note
            above. `type-header-h6` is the `header/h6` Figma binds on the node.
          */}
          <p className="mvp-education__title type-header-h6">How this saving was found</p>
          <p className="mvp-education__subtitle type-body-sm">
            Your current price against the offer’s price
          </p>
        </div>

        <Divider />

        <div className="mvp-education__why">
          <p className="mvp-education__heading type-body-m-semibold">
            Why you’re seeing this
          </p>
          <p className="mvp-education__body type-body-sm">{why}</p>
        </div>

        <div className="mvp-education__card">
          <div className="mvp-education__group">
            <p className="mvp-education__group-label type-body-caption-medium">
              What Monarch Compared
            </p>
            <ul className="mvp-education__list">
              {compared.map((item) => (
                <li key={item} className="mvp-education__item">
                  <IconObject color="blue" size="xs" shape="square">
                    <Icon name="check" size="xs" />
                  </IconObject>
                  <span className="type-body-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Divider />

          <div className="mvp-education__group">
            <p className="mvp-education__group-label type-body-caption-medium">
              What Monarch does NOT do
            </p>
            <ul className="mvp-education__list">
              {SAVING_NOT_DONE.map((item) => (
                <li key={item} className="mvp-education__item">
                  <IconObject color="red" size="xs" shape="square">
                    <Icon name="close" size="xs" />
                  </IconObject>
                  <span className="type-body-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mvp-education__footnote type-body-caption">
          Monarch shows the difference. You decide.
        </p>
      </div>
    </Modal>
  )
}

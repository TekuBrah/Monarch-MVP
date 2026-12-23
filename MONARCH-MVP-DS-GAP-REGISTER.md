# Monarch MVP — Design System Gap Register

**Date:** 2026-08-09
**Scope:** Phase 5, Flows 8–12 (`Finance_transaction`, `Receipt add and link`,
`Finance_Budget`, `Finance_Plan`, `Onboarding`)
**Status:** reconnaissance complete. Nothing in either repo was modified.

---

## 1. Method

### What this document is for

Flow 7 needed **two** design-system bumps, not one. Part A found `CardBalance`
was missing `onClick`; that shipped as v1.2.0; then the build found
`CardBalance` *also* hard-codes `<IconObject color="slate">` with no prop to
override it. The miss was structural: Part A asked "does a DS component exist
for this Figma instance?" and stopped once the answer was yes.

Five flows remained. At one gap discovered per build that is up to five more
bump cycles. This register exists to collapse them into one, and it is
organised **by component, not by screen**.

### What was read

| Stage | Work |
|---|---|
| **A** | 9 of 28 screens read from Figma; component-keyed demand map built |
| **A.2** | the remaining **19 screens** read; demand map extended; two `📄` rows left open |
| **B** | those two rows closed, then **the DS source read against the demand map** |

**Screen coverage: 28 of 28.** Every screen in Flows 8–12 was read directly
from Figma. Nothing in the demand map is inferred from the flow inventory.

### Sources

- **Figma** — local desktop MCP only (`http://127.0.0.1:3845/mcp`). Reachability
  proven by an **authenticated `whoami` round-trip returning real user data**
  (`Teku Cheong` / `tekucheong@gmail.com` / plan `team::1142871351349340621`,
  pro tier, Full seat), re-proven at the start of Stage A.2 and Stage B. Never
  an open-port check. File key `v9MI8jxTaXiJA234Hkanlf`.
- **Design system** — `D:\Claude\Design system test`, **source only**. Every
  component's `.tsx` *and* `.css` were read. Not `dist/`, not the `.d.ts`
  alone. That distinction is the whole point: `CardBalance`'s
  `<IconObject color="slate">` is invisible in the type declaration and
  invisible in `dist/`, and is findable only in source.
- **MVP** — `D:\Claude\Monarch-MVP` @ `main` `183b412`, clean tree.

### Scale

**40 DS components** are touched by Flows 8–12. Every one was read.

---

## 2. The register

Twelve entries. Tags are exactly as defined in the sweep brief. **G11 and G12
were added after the original sweep** — they come from MVP gates (α and D), not
from Flows 8–12, which is why their `Flows` cell is `—`.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G1** | *(none exists)* | A **bottom-anchored, full-width sheet**. F8's filter sheet is 375×609 at y=203; F9's transaction sheet 375×649 at y=163 and 375×897 at y=69. All flush to the frame bottom. | `component-gap` | **8, 9** | `grep -rniE "bottomsheet\|bottom-sheet\|actionsheet\|drawer" src/components/` → **zero matches**. `Modal.css:6-7` is hard-centred `align-items: center; justify-content: center` with no variant |
| **G2** | *(none exists)* | The **iOS action sheet** on F9 `add receipt` — Photo Gallery / Camera joined by a hairline, Cancel separated. Drawn entirely as `Group 2/3/4/5`, `Rectangle 3/4`, `Line 1` and bare `text`. The only fully uncomponentised interactive surface in the five flows. | `component-gap` | **9** | Figma `1266:14281` `0:598`–`0:610`; no DS primitive composes it (see G1 evidence) |
| **G3** | `CardBalance` | Per-category badge tint (teal / green / yellow / orange). | `prop-gap` | **7** (shipped) | `Card/CardBalance.tsx:19` — `<IconObject color="slate" size="l">`. **Both `color` *and* `size` are hard-coded.** v1.2.0 added `onClick` and did not close this |
| **G4** | `SummaryItem` | Same per-category tint, inside `card/monthly budget`'s `item/summary` rows (`icon_wallet`, `icon_Spend`). | `prop-gap` | **10** | `Item/SummaryItem.tsx:22` — `<IconObject color="slate" size="l">`, character-identical to G3. **A second instance of the reference defect** |
| **G5** | `CardDataDisplay` | A **wide 311×56 label-left / value-right row** (F11 "Savings · RM 600/year"), alongside the 147.5×112 and 163.5×80 tiles. | `prop-gap` | **11** | `Card/CardDataDisplay.css:3` `flex-direction: column` with no orientation prop; `:10` `max-width: 300px` also blocks 311. Figma **detached** the node to build it |
| **G6** | `DatePicker` | A **visible title caption above the date** — Figma's `Date range picker` renders `title` + `date` (`title="Date (From)"`, `"Date (To)"`, target date, DOB). | `prop-gap` | **10, 11, 12** | `DatePicker/DatePicker.tsx` — has `ariaLabel`, documented "this component has no visible label". No `label`/`title` prop exists |
| **G7** | `IconObject` | **16×16**, ×6 on F11 `education`'s check/cross checklist. | `prop-gap` | **11** | `IconObject.tsx:19` ramp is `'s'\|'m'\|'l'\|'xl'\|'xxl'`; `IconObject.css:21-25` = 20/24/32/40/56. **16px is `--brand-scale-400`, which already exists** — an `xs` step is token-backed and additive, not a new token |
| **G8** | `Modal` | Reuse as a sheet needs the header and its ✕ suppressible. | `prop-gap` | 8, 9 | `Modal/Modal.tsx:109` renders `<div className="mn-modal__header">` **unconditionally**, and `:119` hard-codes the close `IconButton`. Compounds G1 |
| **G9** | `Chips` | *(latent — met for these flows)* The leading glyph is fixed. | `prop-gap` | — | `Chips/Chips.tsx:15` — `<Icon name="done" size="s" />` always renders. Harmless for F9's `success`/"Linked" demand; a `removed` chip would still show a checkmark |
| **G10** | `FilterChip` | *(latent — not triggered)* Both-icons padding. | `token-gap` | — | `FilterChip.css` FAIL-LOUD literal `padding-left: 10px` when `iconLeft` **and** `iconRight` are set — 10px is off the `--brand-scale` ramp. F8's chips carry no icons |
| **G11** | `Blanket` | **Background scroll lock under an open modal.** The DS `Blanket` does not lock it, so the page behind a modal scrolls. | `prop-gap` | — | *Register `G11` — the flow inventory's `G`-numbers are a different series and run only G1–G3; this is the register's.* Measured at Gate α on `/finance/holding/fd`, both themes, numbers identical in each: `overflow` and `position` on `<html>` and `<body>` compute the same open and closed, and `window.scrollY` moves **0 → 71** under both a scripted `window.scrollTo(0, 200)` and a real `mouse.wheel` gesture. **Not a rendering defect** — the fixed scrim follows the viewport, so hit-testing 10px below the old fold returns `div.mn-blanket` once it is scrolled into view — but scroll-locking is standard modal behaviour and its absence is an accessibility concern. **DS-side; not fixable from the MVP.** Candidate for a single `Blanket` fix in one DS release alongside **G12** and the logo-asset work |
| **G12** | `Blanket` | **Frame awareness.** `Blanket.css` is `position: fixed; inset: 0`, so above the MVP's 430px frame cap it dims the FULL VIEWPORT rather than the capped frame. | `prop-gap` | — | *Register `G12`, same series as G11 and unrelated to the flow inventory's `G1`–`G3`.* Newly visible as of **Gate D**, which capped the app at 430 and centred it; invisible before, because the frame filled the window. **The modal CARD is unaffected**: at 375 wide centred on a 1280 viewport it lands at 452.5, inside the frame's 425–855. So this is the SCRIM overreaching and nothing else. Whether it should is a **design call, not a defect ruling** — the same both-halves shape as G5/G6 in §5. **DS-side; not fixable from the MVP**, and `inset: 0` on a fixed element cannot be bounded by a consumer without a seam the DS chooses to expose. Candidate for a single `Blanket` fix in one DS release alongside **G11** and the logo-asset work |

### `not-a-gap` — verified met, so these are never re-checked

| Component | Demand | How it is met |
|---|---|---|
| **`Tabs`** | 5 tabs, 428 natural in 343 → scroll | `isScrollable` (v1.2.0). `TabsProps.tabs` has no count constraint; roving tabindex computes from `tabs.length` |
| **`ListItem`** | one leading slot for merchant logos **and** person avatars; receipt glyph left of the amount; signed amounts with no colour split | `leading?: ReactNode` (docstring: "company logo, Avatar, or crypto mark"). `ListItem.tsx:85` puts `receipt_long` inside `.mn-list-item__amount-row` before the amount — exactly Figma's position. `amount` is one pre-formatted string in one class, so `+RM 1200.15` renders in the default colour, matching Figma |
| **`RangeSlider`** | two handles, tooltip, `RM` formatting, paired currency inputs | `minValue`/`maxValue`/`formatValue`/`showTooltip`/`showInputs` — all four demands are named props |
| **`DonutChart`** | 7 segments + centre label | `segments: DonutSegment[]` with `ChartHue` names; `innerRadius` **default 0.648, measured from Figma's `Pie Chart` `0:379`** — the exact Flow 10 node |
| **`ProgressStepper`** | 7 × 24×4 pills, current/past vs future | `ProgressStepper.css` — 24×4, `--brand-scale-1800` pill radius, `--mapped-surface-default-default` (future) vs `--mapped-icon-primary-default` (active). `totalSteps` defaults to 7 |
| **`CardMonthlyBudget`** | two heights (343×208, 343×96) | `state?: 'default' \| 'addNew'` plus `percentage`/`amountLeft`/`totalAmount`/`availableAmount`/`spentAmount` |
| **`CardGoals`** | image header, title, pct, saved/target | `image?` slot + `title`/`percentage`/`current`/`total` |
| **`ProgressBar`** / **`ProgressRing`** | nested and standalone; `amountLeft`/`left`/`totalAmount` | `showLabels`, `percentageLabel`, `current`/`total`; ring has `caption`/`amount`/`total` |
| **`FilterChip`** | `label` + selected, fill `rgba(4,110,255,0.1)` | `isSelected`; fill is `color-mix(in srgb, var(--mapped-border-primary-default) 10%, transparent)` — the exact value, derived from a real token |
| **`Field`** | search with leading glyph + trailing filter button | `leadingIcon` + `trailingIcon`; also `isCompact`, `isInvalid`, `isRequired` |
| **`Menu` / `MenuItem`** | 7-row multi-select with checkboxes | `slotContent` + `isOptionList` (roving tabindex); `MenuItemType` includes `'checkbox'` |
| **`Tag`** | 28×18 badge on a photo thumbnail | `appearance="overlay"`, `size="s"`, `iconBefore`/`iconAfter` |
| **`Divider`** | horizontal **and** rotated vertical | `orientation?: 'horizontal' \| 'vertical'` |
| **`Slider`**, **`Toggle`**, **`Radio`**, **`Checkbox`**, **`Avatar`**, **`Badge`**, **`Label`**, **`IconButton`**, **`Select`**, **`HeaderBg`**, **`BottomNavigation`**, **`StatusBar`**, **`Button`**, **`Icon`**, **`Logo`**, **`ElementWrapper`** | as mapped in Stage A/A.2 | prop surfaces cover the demand with no hard-coded internal in the way |
| **`HeaderDefault`** | F8 sheet header with a "Reset" action; F12 header carrying the stepper | `actionLabel`/`onAction`; `isProgressStepper`/`currentStep`/`totalSteps` |

---

## 3. Sequencing view — what blocks which flow

| Blocks | Gaps | Note |
|---|---|---|
| **Flow 8** (earliest) | **G1**, G8 | The filter sheet is the screen. Without a bottom-anchored sheet there is nothing to build the flow's only overlay from |
| **Flow 9** | **G1**, **G2**, G8 | Three bottom-anchored sheets plus the action sheet. G2 is Flow 9 only |
| **Flow 10** | **G4**, G6 | G4 is visible on the Budget tab's three cards; G6 on the add-budget modal |
| **Flow 11** | **G5**, **G7**, G6 | All three are single-screen, low-severity |
| **Flow 12** | G6 | One field caption |
| **Not blocking** | G3, G9, G10, G11, G12 | G3 already ships (slate badges render today); G9/G10 are latent and untriggered; G11/G12 are `Blanket` items from MVP gates, outside Flows 8–12 entirely |

> **CORRECTION, MVP Gate 67 (2026-09-24).** The **Flow 10** row above is stale and
> is kept as history. **G4 and G6 do not block Flow 10.** Both were closed in DS
> source at **v1.3.0** (commit `364f8ca`, "Gate 2") and the closure was never
> recorded here: `SummaryItem.iconColor` (G4) and `DatePicker.label` (G6) exist at
> `v1.3.0` and not at `v1.2.0`. G3 (`CardBalance.iconColor`) closed in the same
> commit. See **2n**.

**The critical path is G1.** It blocks the two earliest flows, it is the
largest single item, and G8 is a strict prerequisite of solving it by extending
`Modal` rather than adding a new primitive.

Everything else can slip a release without stopping a build.

---

## 4. FIX IN FIGMA — the DS is correct

Kept separate from the code gaps because **no DS work is implied by any of it.**

### 4a. The foreign-variable batch — six families, and the DS already handled every one

Stage A.2 found variables and hexes belonging to no Monarch token namespace,
sitting on shared components across four of five flows. The hypothesis under
test was that they were third-party template residue confined to decorative
mockups. **That is false — they sit on real, shared components** (`Tab`,
`Modal`, `card/monthly budget`, the navbar scrim). But so is the worry, because
the shipped DS uses a proper Monarch token in **every** case.

| Figma variable | Value | Where in Figma | What the DS actually ships |
|---|---|---|---|
| `--token('color.border.selected')` | `#0c66e4` | `Code parts / <Tab>` selected underline — **all five flow dumps** | `var(--mapped-border-primary-default)` |
| `--accent02` | `#2d3436` | `item/summary` amount (×7), `HeaderDefault` title | `var(--mapped-text-default-default)` |
| `--neutral01` | white | `Modal` surface | `var(--mapped-surface-elevation-default)` |
| `--neutral02` | `#6b7280` | `Finance_Receipts` group label | mapped text tokens |
| `--mc_primary` | `#046eff` | F11 `Finance_Plan` (×2) | `--mapped-*` primary family |
| `--foundations/white` | white | navbar scrim gradient (×3) | see carried-forward item 4 |
| `--token('space.050' / '.150' / '.200')`, `--token('color.text')`, `--token('elevation.surface.overlay')` | Atlassian | `Select` menu rows, `1266:14336` | `--brand-scale-*` / mapped tokens |

**Proof the DS is clean:** `grep -rniE "accent02|neutral01|neutral02|mc_primary|foundations/white|--token\(" src/` over the whole design system returns **two hits, both comments** —
`Header/HeaderDefault.css:50` and `Item/SummaryItem.css:13` — each explicitly
recording that Figma specifies a raw unmapped `Accent02 #2d3436` with no
brand/alias/mapped equivalent, and that the nearest real semantic token was
used per approval. `#0c66e4` appears **once** in the entire DS, in a `Tab.css`
comment stating the same.

→ **`figma-defect` ×6 families. Zero DS action.**

### 4b. `Tab`'s selected underline — checked hard, and it holds

The brief warned not to let a clean CSS read close this, because `CardBalance`
was right in its type declaration and wrong in the DOM. Three independent
checks:

1. **Exactly one rule** sets the underline, in source and in the shipped
   `dist/index.css`: `.mn-tab--selected::after { background: var(--mapped-border-primary-default) }`.
   `grep -rn "mn-tab--selected" src/**/*.css` finds no competing declaration —
   there is no second rule for a cascade to prefer.
2. **The token dark-flips.** `--mapped-border-primary-default` → `--alias-primary-500`
   (`globals.css:476`, light) and `--alias-primary-600` (`:670`, inside
   `[data-theme="dark"]` at `:522`) → `--brand-blue-500` / `--brand-blue-600`.
3. **`#0c66e4` reaches no stylesheet** — its single occurrence is a comment.

⚠️ **The live-DOM confirmation was NOT run**, and I am not claiming it was. No
dev server was running (`curl localhost:5174` → no listener) and starting one
was out of scope for this session. What closes it completely is one
`getComputedStyle(tab, '::after').backgroundColor` read per theme against a
rendered `Tab`. I judge the risk low — the DOM failure mode requires a
competing declaration, and there is none — but it is stated as outstanding
rather than papered over.

### 4c. Other Figma-side defects observed, not investigated further

- F8 `A1` — the filter sheet is titled **"Network Fee"**, lifted from Flow 5's
  gas-fee sheet. A visible heading, not hidden text.
- F8 `A2` — **"Transaction Merchant"** labels both the merchant `Select` and the
  RM range slider. The second should read "Transaction Amount".
- F11/F10/F9 — `❖ Link` instances present but **hidden**, replaced by raw
  `text` nodes (F10 ×1, F11 ×3). Same class as Flow 1 A4.
- F12 `_09` — the theme preview cards carry literal `#f7f7f7`, `#555`, `#222`,
  `#4895ff`. Decorative mockup art; see carried-forward item 10.

---

## 5. `shape-mismatch` — design calls, not code fixes

**These do not resolve by reading a prop surface.** Each asks whether the design
system *should* support the usage at all. They need Teku, not a DS session.

| # | Usage | The question it actually is |
|---|---|---|
| **S1** | `Field` rendered as a 24-tall applied filter chip (F8, F9) | `Field` renders an `<input>`. The DS already ships `Chips`, `Tag` **and** `FilterChip`, any of which fits a dismissible applied-filter pill. Is this a Figma component-choice error, or is an applied-filter chip a distinct thing that needs its own answer? |
| **S2** | `Blanket` 812 tall over a 966-tall screen (F9 `Receipt added`) | The scrim does not cover its own frame. Authoring slip, or is the sheet meant to extend past the scrim? |
| **S3** | `Field` **detached** to embed a country-code selector inside itself (F12 `_06` `0:282`) | Code-side this is already possible — `leadingIcon` takes a `ReactNode`. So the Figma component could not do what the code can. Should the Figma component gain a leading slot, closing the detach at source? **Second detach-to-extend in the file, after `Tabs`.** |
| **S4** | `list/chart legend` as key-value metadata rows (F9, detached ×3 across two screens) | Fourth distinct purpose for this component, and **never once an actual chart legend**. Does the DS need a key-value row primitive, or is `ChartLegendItem` simply misnamed for what it has become? |
| **S5** | `card/data display` at three aspect ratios, one detached into a wide row (F11) | Also has a concrete code fix — **see G5**. The design question is whether one component should span a 147×112 tile and a 311×56 row, or whether those are two components |
| **S6** | `IconObject` at 16×16 (F11 `education` ×6) | Also has a concrete code fix — **see G7**. The design question is whether the ramp gains an `xs` step or the design steps up to the existing 20px |
| **S7** | `Tabs` detached frame positioned at **`x=-69`** (F9 `View receipt`) | Horizontal scroll simulated by hand in Figma. Not a code question at all — v1.2.0's `isScrollable` already covers it. It is evidence of the demand, and the Figma frames should be re-instanced once the component is trusted |
| **S8** | `Select / Transfer` used as a **category picker** (F10) and a **funding-source picker** (F11) | *Found in Stage B.* `SelectTransfer` is an amount-plus-currency control (`onAmountChange`, `currencyFlag`, `currencyMenuSlot`). Neither use is an amount. Plain `Select` fits both. Wrong component chosen in Figma, or does the name simply lag its use? |

S5 and S6 appear in both this section and the register: they have a real code
fix **and** a design question behind it, and closing only one leaves the other
open.

---

## 6. Carried forward — already-known DS items

Transcribed, **not re-derived and not re-investigated** this session. They
belong here so the DS session has one document.

| # | Item | Source |
|---|---|---|
| 1 | **`CardBalance` has no `iconColor`** — hard-coded `slate`. Flow 7's STOP-class finding. *(Re-confirmed in source this session as **G3**, and found a second time as **G4**.)* | Flow 7 Part B close-out |
| 2 | **E-3** — no on-color area-fill token. `LineChart`'s `onColor` series renders no area because tinting white needs an opacity, and no mapped alpha token can express it | Flow 7 Part B |
| 3 | **E-4** — dark-mode axis labels near-black. `--mapped-text-on-color-caption` dark-flips to near-black on a coloured card | Flow 7 Part B |
| 4 | **`--gradient-*` tokens never dark-flip** — white scrim over a dark page. *(Note: v1.2.0 shipped `--mapped-gradient-default/subtle`, which do flip; the un-prefixed originals still do not.)* | Handoff 08082026 §7 |
| 5 | **White-on-`--brand-*-400` low contrast, 10 of 12 hues, both themes.** A ramp question — **explicitly NOT an AA blocker**, because every card states its category as text, so colour is redundant with the label | Handoff 08082026 §A4 |
| 6 | **`ElementWrapper` renders via an inline `style={{}}` object**, violating the DS's own `CLAUDE.md` ban | Handoff 08082026 §7 |
| 7 | **DS `package.json` reads `version: 1.0.0`** while tags moved. *(Observed at v1.2.0: now reads `1.2.0` — may already be closed; not re-verified as a register item.)* | Handoff 08082026 §7 |
| 8 | **DS `CLAUDE.md` points at `src/main.tsx`**, deleted in the Phase 2 restructure | Handoff 08082026 §7 |
| 9 | **`Tabs` scroll-into-view uses `behavior: 'smooth'` only** — inert wherever smooth is unavailable, silently. Measured in Flow 7: every smooth scroll no-ops in that browser pane, with `prefers-reduced-motion: false` | Flow 7 Part B |
| 10 | **The three-mode contrast picker** (F12 `_09` — Standard / Dimmed / High Contrast, plus an independent text-scale axis) against the DS's two-theme `--mapped-*` layer. A **token-architecture question, confined to one configuration screen, NOT a blocker.** Stage A.2 confirmed the three modes are authored on `_09` alone; all ten onboarding screens render light | Stage A.2 |

---

## 7. Unverifiable / needs Teku

| # | Item | Why it is open |
|---|---|---|
| **U1** | **`Tab` selected underline — live DOM confirmation** | Statically airtight (§4b), but no `getComputedStyle` read was taken. No dev server was running and starting one was out of session scope. One measurement per theme closes it |
| **U2** | **G1 — one sheet primitive or two?** | The five flows draw **two distinct shapes**: bottom-anchored full-width sheets (F8 ×1, F9 ×3) and centred inset cards (F9 ×2, F10 ×1, F11 ×2). `Modal` already covers the second. Whether the first is a `Modal` variant or a separate `Sheet` is a DS design call |
| **U3** | **G2 — is the action sheet a DS primitive at all?** | It could legitimately be an MVP rule-4 composition over `Blanket`. It appears on exactly one screen. Building a DS primitive for a single use may be the wrong trade |
| **U4** | **All eight `shape-mismatch` items (§5)** | Each is a design decision about whether the DS should support a usage. None is answerable from code |
| **U5** | **Flow 12's `OTP Qwerty keyboard`** (instanced on `_06`, `_07`, `_08`) and the **camera shutter** (`_04`, `_09`, raw ellipses) | Judged OS/device chrome, not DS concerns. Recorded in case Teku disagrees |
| **U6** | **`Select / OTP`** — six 50.5×58 single-digit boxes, authored as `<frame>`s, not instances | No DS component covers a segmented OTP input. Whether that is a `component-gap` or an MVP composition of six `Field`s depends on whether OTP entry recurs beyond Flow 12. **Not filed as a gap** — one flow, one screen |

---

## 2a. Status at MVP Gate 41 (2026-09-01) — DS pinned at v1.16.0

**THE REGISTER ABOVE IS DATED 2026-08-09 AND WAS WRITTEN AGAINST v1.2.0. Thirteen
DS releases have shipped since.** Four entries have moved, and they are recorded
here rather than by editing the rows above, so the original sweep stays readable
as the document it was.

Every closure below was re-derived against the **pinned** package in
`node_modules/@monarch/design-system`, never against the DS working tree and
never against a changelog.

| # | Was | Now | How it was checked |
|---|---|---|---|
| **G1** | `component-gap` — no bottom-anchored sheet; *"the critical path… blocking Flows 8 and 9"* | **CLOSED** | `Sheet` ships. `dist/components/Sheet/Sheet.d.ts` exists in the pin; `git ls-tree` on the DS shows `src/components/Sheet/` absent at `v1.2.0` and present at `v1.3.0` (4 files), so **v1.3.0 is the release that closed it**, as carried |
| **G9** | `prop-gap` — `Chips`' leading glyph is a fixed `done` checkmark | **CLOSED** | `dist/components/Chips/Chips.d.ts` declares `icon?: React.ReactNode` and documents *"pass `null` for no glyph at all"*. Present at both `v1.15.0` and `v1.16.0`, so it closed **before** this gate, not because of it. Flow 8's four applied chips are the first MVP consumer to pass `null` |
| **G10** | `token-gap` — `FilterChip.css` FAIL-LOUD literal `padding-left: 10px` when both icons are set | **CLOSED** | zero matches for a `10px` literal in any `.mn-filter-chip` rule of the pinned `dist/index.css` |
| **G8** | `prop-gap` — `Modal`'s header and ✕ are not suppressible, *"compounds G1"* | **OPEN, but MOOT for Flow 8** | still unconditional — `Modal.tsx:115` renders `<div className="mn-modal__header">` with no guard (**the register cites `:109`; the file grew underneath the reference**). It only ever mattered as a way to fake a sheet out of a `Modal`, and G1 removed the need: Gate 43 composed the real `Sheet` |

**G11 and G12 are unchanged and still open.** Both are `Blanket` items and
neither is fixable from this repo.

### Two new entries — G13 and G14, both `Sheet` (renumbered at Gate 43)

**THESE WERE `U1` AND `U2` UNTIL GATE 43, AND THAT WAS A CATEGORISATION ERROR AS
WELL AS A COLLISION.** They were lettered `U` for **U**pcoming Flow 8/9 sheet
work, which put them in the same namespace as §7 "Unverifiable / needs Teku"
U1–U6 — so `U1` and `U2` each meant two different things depending on which
section you were in, and `U3`/`U4` were taken by §7 alone.

**THE FIX IS NOT A FIFTH LETTER; IT IS PUTTING THEM IN THE SERIES THEY ALWAYS
BELONGED TO.** These are ordinary register entries — a named component, a
concrete demand, a tag, affected flows and evidence — which is exactly what
`G1`–`G12` are. §7's `U` series is a different KIND of thing: open questions
nobody can answer from code. Extending `G` is also the established precedent
rather than an innovation: **`G11` and `G12` were themselves added at MVP Gates
α and D, after the original sweep**, by the same mechanism.

Four letters (`E`, `H`, `T`, `V`) were measured free across all three numbered
documents and all four were rejected: inventing a fifth series to hold two rows
compounds the ambiguity this renumber exists to remove.

**§7's U1–U6 WERE DELIBERATELY NOT TOUCHED.** They are the original 2026-08-09
sweep, and §1 states that sweep "stays readable as the document it was". The
newer pair moves; the original does not.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G13** | `Sheet` | **Frame awareness.** The panel should cap at the app's frame width rather than spanning the window. | `prop-gap` | **8, 9** | **MEASURED at Gate 43** (was: derived from shipped CSS only). `.mn-sheet` is `position:fixed; inset:0` and `.mn-sheet__panel` is `width:100%` with **no `max-width` in any `.mn-sheet*` rule** — computed `max-width` reads `none`. Contrast `.mn-modal__card`, `width:100%; max-width:375px`, already frame-safe. Rendered widths below |
| **G14** | `Sheet` | **Background scroll lock** while the sheet is open. | `prop-gap` | **8, 9** | **MEASURED at Gate 43** by behaviour, not by reading CSS. `Sheet.tsx` portals to `document.body` and never touches `overflow` on `<html>` or `<body>`; with the sheet open the page behind scrolls its full extent. Same defect class as **G11**, which is scoped to `Blanket`/`Modal` and does not name `Sheet` |

#### G13 — the measurement, taken at Gate 43

**THE "NOT MEASURED" CAVEAT THAT STOOD HERE IS DISCHARGED.** It read that no
`Sheet` consumer existed yet so there was nothing to measure, and directed a
later gate to measure above 430 before treating the width as established. That
has now been done.

Measured through a Playwright-launched Chromium at `deviceScaleFactor: 2` with
`--disable-partial-raster`, against a throwaway `Sheet` mounted on the
Transactions tab and reverted byte-identical afterwards. The app was compiled
through the LIVE source alias, i.e. DS `v2.0.1`.

| viewport | panel rect | `.mvp-shell` rect | overhang per side |
|---|---|---|---|
| 375 | `left 0, right 375`, **width 375** | `left 0, right 375`, width 375 | **0** |
| 430 | `left 0, right 430`, **width 430** | `left 0, right 430`, width 430 | **0** |
| 768 | `left 0, right 768`, **width 768** | `left 169, right 599`, width 430 | **169** |
| 1280 | `left 0, right 1280`, **width 1280** | `left 425, right 855`, width 430 | **425** |

Computed `max-width: none` and `position: fixed` on `.mn-sheet` at every width;
the panel's portal parent is `document.body`, confirmed, which is why the
shell's `max-width: 430px` cannot contain it.

**THE SUITE'S TWO VIEWPORTS CANNOT SEE THIS, AND THAT IS THE POINT.** At 375 and
430 the panel width EQUALS the frame width and the overhang is exactly 0 — not
because the panel is frame-aware, but because the Gate D cap does not bind at or
below 430. The defect is latent at every width the visual net covers and only
appears above the cap. This is the same shape as the Gate 13 `sizing='fill'`
finding and the Gate 33 `CardBalance` cap: a real geometry fact that the pinned
viewports are arithmetically incapable of exposing.

**IT IS THE SAME CLASS AS GATE D's FIVE FIXED ELEMENTS.** Gate D found that
`position: fixed` chrome does not inherit the shell's cap and gave the nav,
scrim, FAB, theme switch and toast an explicit `--mvp-frame-inset`. `Sheet` is a
DS component with no such seam, so it is the sixth case and the first that this
repo cannot fix.

**G13 IS DS-SIDE PER RULE 3, AND THE OBVIOUS CONSUMER-SIDE FIX IS KNOWN TO BE
FATAL.** Capping the panel from the MVP would mean wrapping it in a
`transform`, `contain` or `filter` container — and Gate D measured all three:
each establishes a containing block and **un-fixes** the element, relocating it
to the bottom of the document and making it unhittable. The seam has to be
exposed by the DS.

#### G14 — the measurement, taken at Gate 43

**VERIFIED BY BEHAVIOUR, NOT BY READING CSS**, because a missing scroll lock is
an absence, and an absence cannot be confirmed by finding no rule — only by
watching the page move. Same context as G13 above.

With the sheet open, at BOTH 375 and 430, identically:

| probe | result |
|---|---|
| document scrollable extent behind the sheet | 1428 − 812 = **616px** |
| `window.scrollY` before opening | 0 |
| after `window.scrollBy(0, 300)` | **300** — the page moved |
| after a real `mouse.wheel` over the scrim | **616** — scrolled to the very end |
| computed `overflow` on `<html>` / `<body>` | `visible` / `visible` |
| computed `position` on `<body>` | `static` |
| `.mn-sheet` bounding top after scrolling 616px | **0** — the sheet itself correctly stays put |

So the sheet holds its position while the entire page behind it scrolls out from
under it. The last row matters: this is **only** a missing scroll lock, not a
broken `position: fixed`.

**THIS REPRODUCES THE GATE α `Blanket` FINDING IN A SECOND COMPONENT.** Gate α
measured exactly this on the preset modals — `overflow: visible` on both
`<html>` and `<body>` with the overlay open, and a real wheel gesture moving the
background — and logged it as G11.

**WHETHER G14 FOLDS INTO G11 IS THE REVIEW THREAD'S CALL, NOT THIS DOCUMENT'S.**
They are the same defect in two components, and G11 already proposes a single
`Blanket` fix. Listed separately here because G11's evidence names `Blanket` and
`Modal` specifically and a reader checking `Sheet` against it would find nothing.

**NEITHER G13 NOR G14 WAS FIXED, AND NEITHER MAY BE FIXED FROM THIS REPO.**
Rule 3. An MVP-local `max-width` on `.mn-sheet__panel` would be a finding, not a
fix — it is the equal-specificity override on DS geometry that Gate 13 removed
on measurement — and Gate D proved the three container-based alternatives
(`transform`, `contain`, `filter`) each un-fix the element.
### Two new entries — G15 and G16, opened at MVP Gate 43 building the filter Sheet

Both were found by BUILDING the sheet rather than by reading either source, and
both are `Select`. Neither was fixed here (rule 3).

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G15** | `Select` | **Fill the content column.** Figma's merchant dropdown is **343 wide** — the whole 375−32 gutter. | `prop-gap` | **8, 9** | `.mn-select` declares a hard `width: 320px` whose own comment calls it *"Figma demo width; caller-controllable"*, and **`SelectProps` exposes neither a `sizing` prop nor a `className`** — so there is no mechanism to control it with, and the comment's claim is not met. Measured live at Gate 43 on `/finance [tab:transactions] [overlay:filter]`: the control renders **320 wide in a 343 column**, 23px short, at 375 AND at 430. **This is B2 again on a different component** — same shape, same tag, same fix |
| **G16** | `Icon` | A **storefront / merchant mark** for the merchant dropdown's leading slot. | `component-gap` | **8** | Figma draws a storefront glyph inside the `Select` trigger before "Watson". The DS `Icon` registry is **102** named assets and contains **no `storefront` and no `store`** (`grep` over `Icon/icons.ts`: zero matches for either). *(**102 CORRECTED FROM 101 AT GATE 46.** The 101 was never measured here — it was quoted from a prose comment in the DS's own `Icon.test.tsx`, written at Gate 4 and stale by the time G16 was opened. The zero-matches claim that decided the gap was always right; only the size was wrong.)* `Select` DOES expose the slot (`leadingSlot`), so this is an ASSET gap, not a prop gap — the composition point exists and there is nothing to put in it |

**G15 SHIPPED UNFIXED AND VISIBLY SHORT, WHICH IS THE B2 PRECEDENT AND NOT AN
OVERSIGHT.** An MVP-local `.mn-select { width: 100% }` is the
equal-specificity override on DS geometry that Gate 13 removed on measurement,
and that `TransactionsLedger`'s own search-field note explicitly forbids. B2
rendered a 240px field in a 343 column for two whole gates before DS v2.0.0
closed it; the same disposition applies here. The call site carries a comment
saying so, so a future session does not "tidy" it into an override.

**G16 WAS NOT FILLED WITH A NEAR-MISS GLYPH.** Substituting an unrelated icon
would be exactly the "do not substitute a control the mockup draws differently"
failure, and it would make the gap invisible. The slot is left empty.

#### Both CLOSED at MVP Gate 46 — DS v2.1.0 shipped both, adopted here at v2.2.0

| # | Status | What closed it | Verified in this repo |
|---|---|---|---|
| **G15** | **CLOSED** | `Select.sizing?: 'fixed' \| 'fill'` plus `.mn-select--fill { width: 100% }` | Adopted in `TransactionFilterSheet.tsx`. Measured live at 375 and 430 through a Playwright-launched Chromium at DPR 2: the trigger renders **343** in the 343 column and **398** in the 398 column, so the 23px shortfall is **0 at both viewports**, and the element carries `mn-select--fill` |
| **G16** | **CLOSED** | `storefront` added to the `Icon` registry, taking it **102 → 103** entries | Present at `dist/components/Icon/icons.d.ts:350` AND in the sibling source `Icon/icons.ts:189` — both paths checked, because the Vite alias compiles the second and the pinned dist is what `tsc` reads. Adopted as `leadingSlot={<Icon name="storefront" size="m" />}`; the trigger now renders two SVGs where it rendered one |

**THE "BEFORE" FIGURE WAS RE-DERIVED AT GATE 46 AND IS 102, NOT THE 101 THIS
ENTRY CARRIED FOR THREE GATES.** Derived by counting the `ICONS` object's own
keys at each tag rather than by trusting any prose:

```bash
git show v2.0.1:src/components/Icon/icons.ts | awk '/^export const ICONS/,/^\}/' | grep -cE "^  [A-Za-z0-9_]+:"   # 102
git show v2.2.0:src/components/Icon/icons.ts | awk '/^export const ICONS/,/^\}/' | grep -cE "^  [A-Za-z0-9_]+:"   # 103
```

and the delta confirmed to be exactly one key by `diff`-ing the two sorted key
lists: `> storefront:`, nothing else.

**A NAIVE PER-LINE GREP UNDERCOUNTS BADLY AND IS THE TRAP TO AVOID HERE.**
`grep -cE "^  [A-Za-z0-9_]+: *[A-Za-z0-9_]+Icon,?$"` returns **66/67** across
the same two tags, because entries carrying a trailing comment or a differently
shaped right-hand side do not match. Count the object's KEYS, not the lines that
happen to look like assignments.

**WHERE 101 CAME FROM, because the propagation is the lesson.** It was a prose
comment in the DS's `Icon.test.tsx`, written at Gate 4 and never re-derived. The
DS has since corrected it in place and its own comment now names this repo as
the victim — G16 quoted the comment as fact rather than measuring, and a number
nobody owned became evidence in two repos. Neither the gap nor its closure ever
depended on it: what decided G16 was `grep` returning **zero** for `storefront`
and `store`, which was true at 101, at 102 and at any other size.

**NO MVP-LOCAL OVERRIDE WAS EVER WRITTEN FOR EITHER, WHICH IS THE POINT.** G15
shipped visibly short for three gates rather than being papered over with
`.mn-select { width: 100% }`, and G16's slot was left EMPTY rather than filled
with a near-miss glyph. Both closed by the DS growing the seam — rule 3 working
as designed, and the reason each closure is one prop and nothing else.

**`Select.sizing` AND `Sheet.sizing` DO NOT SHARE A VALUE UNION, AND MUST NOT BE
ASSUMED TO.** `Select.sizing` is `'fixed' | 'fill'`; `Sheet.sizing` — adopted in
the same file at the same gate — is `'hug' | 'fill'`. The DS's own doc comments
give the reason, and it is not an inconsistency: Select's default is a literal
320px box, so Figma's `hug` would name behaviour it does not have, while Sheet's
default is genuinely hug-height, so `'fixed'` would name behaviour IT does not
have. Read each from its own `.d.ts`; never infer one from the other.
`Sheet.sizing` is additionally the only `sizing` prop in the DS whose axis is
HEIGHT rather than width.

### One new entry — G17, `HeaderBg`, opened at MVP Gate 44 making the app installable-clean

Found by INSTALLING the app rather than by reading either source: standalone on
Android the phone draws its own status bar, and this app draws a second, fake
one underneath it. Not fixed DS-side (rule 3).

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G17** | `HeaderBg` | **Suppressible status bar, and safe-area awareness.** A consumer running standalone must be able to (a) turn off the fake `StatusBar` and (b) put a legibility scrim in the safe-area strip above the header's own content. | `prop-gap` | **1, 7, 8** | `HeaderBg.tsx:74` renders `<StatusBar mode="Dark" …/>` UNCONDITIONALLY. `HeaderBgProps` exposes `statusBarTime` but no `showStatusBar`, and no slot above `.mn-header-bg__content` — so a consumer can change the fake clock's TEXT but cannot remove the clock. Measured at Gate 44: installed standalone the app shows two status bars, the phone's real one and this one. `HoldingDetailScreen` is unaffected by the prop half because it renders `StatusBar` itself and can simply stop — the gap is specifically that `HeaderBg` cannot |

**THE CONSUMER-SIDE ANSWER SHIPPED, AND IT IS A RULE ON DS-OWNED CLASSES —
STATED PLAINLY BECAUSE THAT IS NORMALLY THE THING THIS PROJECT REFUSES TO DO.**
`src/index.css` carries an `@media (display-mode: standalone)` block that
resizes `.mn-status-bar` to the safe-area inset and hides its glyphs, and adds
`.mn-header-bg::before` as the scrim. Three things make this a different act
from the equal-specificity geometry override Gate 13 removed and G15/B2
refused, and all three should be checked before it is ever copied:

1. **THE DS DECLARES NOTHING FOR THIS CONTEXT.** There is no `display-mode`
   query anywhere in the DS, so the block is not contending with a DS opinion —
   it is supplying behaviour for a mode the library does not model.
2. **IT IS ENTIRELY INSIDE THE MEDIA QUERY**, so the browser-tab rendering is
   untouched — measured, ZERO of 104 baselines moved.
3. **THE ALTERNATIVE WAS SHIPPING THE DEFECT.** G15's "ship it visibly short"
   precedent covers a 23px cosmetic shortfall with a working control. This is a
   duplicated piece of OS chrome in the installed app, and there is no prop to
   reach it with at all.

**IT IS STILL A COUPLING AND IT CAN STILL ROT.** The block overrides
`.mn-status-bar`'s `height` and `padding`, so a future `StatusBar` that changes
its own box could interact with it. That is the cost of the missing prop, and
it is the argument for the prop.

#### Gate 44-B — the coupling got LOOSER, and G17 itself is unchanged

**THE PARAGRAPH ABOVE IS GATE 44'S DATED RECORD AND IS ACCURATE FOR GATE 44.**
That block no longer overrides `height` or `padding`: it is now
`visibility: hidden` plus `min-height: env(safe-area-inset-top, 0px)` and
nothing else. `padding: 0`, `min-height: 0`, `height` and `overflow: hidden`
all went, so the MVP no longer contends with `StatusBar`'s own box at all — it
only raises a floor the DS still sets. The coupling that remains is one
direction (the DS may grow the bar; the MVP will never shrink it), which is
strictly less than what Gate 44 shipped.

**THE PROP GAP IS UNCHANGED AND STILL OPEN.** `HeaderBg` still renders
`StatusBar` unconditionally and still exposes no slot above
`.mn-header-bg__content`. G17 is not closed by this.

**THE SCRIM HALF OF G17 IS NOW KNOWN TO BE INERT ON ANDROID.**
`.mn-header-bg::before` is sized to `env(safe-area-inset-top)`, and Android
Chrome grants a standalone PWA no region above the viewport, so that inset is
0 and the scrim has zero height there. It is kept because it is correct and
live wherever the region IS granted. **So the (b) half of G17's demand is
worth less than it looked when it was written** — a slot above the content
would be usable on iOS edge-to-edge and dead on Android. Weight the (a) half
accordingly when the DS rules on it.

### One new entry — G18, `HeaderBg`, opened at MVP Gate 44-B reading `Header/bg`'s full vertical spec

Found by reading the Figma component's COMPLETE vertical box model rather than
just the three figures an earlier gate had needed. Not fixed DS-side (rule 3),
and deliberately not worked around MVP-side either.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G18** | `HeaderBg` | **Honour Figma's FIXED row heights, or expose them.** `Header/bg` fixes its status row at `h-44` and its content row at `h-50`; the DS hugs both. | `shape-mismatch` | **1, 7** | Read from node `390:639` (`Type=No search bar`) at Gate 44-B. Figma: status row `h-[44px]`, content row `h-[50px]`, `gap-[8px]`, 10px below the last row — 44+8+50+10 = **112**, which is the frame's declared height. The DS sets no height on either: `.mn-status-bar` hugs `8px` padding around a 24px line box = **40**, and `.mn-header-bg__row` hugs its tallest child, the 32px avatar = **32**. Measured live at 375, both HeaderBg screens: status bar **40**, header **90**, greeting at y=**52**. So the component renders **22px shorter than the design** — 4 in the status row, 18 in the content row — and the two shortfalls are independent. `gap` (8) and `padding-bottom` (10) are both correct and are not part of this |

**IT IS A RULING, NOT A BUG REPORT, WHICH IS WHY IT IS `shape-mismatch`.** The
DS's hug is a deliberate choice and its own comment records the back-solve that
produced the 10px bottom padding, so nobody transcribed a number wrongly. The
open question is whether Monarch wants Figma's fixed 112 or the DS's hugged 90,
and that is Teku's call rather than a defect to fix.

**IT WAS NOT CORRECTED FROM THE MVP, AND THAT WAS THE CONSTRAINT RATHER THAN
THE PREFERENCE.** Gate 44-B's standalone spacer floors at the app's **40**, not
Figma's 44, precisely so the browser-tab render cannot move: honouring 44 would
change pixels on `/`, `/finance` and every `/finance/holding/*` screen, which is
5 screens and a large share of the 104 baselines. **Whoever rules on G18 should
expect a re-mint**, and should note that the MVP's floor is written as
`min-height` against the DS's own natural height rather than as a literal — so
if the DS adopts 44, the MVP follows with no edit.

**THE SEARCH-BAR VARIANT IS OUT OF SCOPE AND WAS NOT READ FOR THIS.**
`HeaderBgVariant` is `'default' | 'noSearchBar' | 'compact'`, and the Figma node
read at Gate 44 was `Type=No search bar` (`390:639`, 375×112), whose own
`Frame 278`/`Field` search row is `hidden`. This app renders `compact` on
Finance and `noSearchBar` on the Homepage; nothing here renders `default`.

#### G18 CLOSED at MVP Gate 46 — DS v2.2.0 honoured both fixed row heights

The DS took the `shape-mismatch` ruling and adopted Figma's geometry. The whole
CSS delta is two declarations, both FAIL-LOUD raw literals with the token gap
named in the comment rather than curve-fitted out of `calc()` between ramp
steps:

| rule | added | closes |
|---|---|---|
| `.mn-status-bar` | `height: 44px` | the 4px status-row shortfall |
| `.mn-header-bg__row` | `height: 50px` | the 18px content-row shortfall |

So `HeaderBg` goes **90 → 112**, which is the frame height Figma declares, and
44+8+50+10 closes exactly as Gate 44-B derived it.

**IT IS THE MOST EXPENSIVE DS CHANGE THIS REPO HAS ABSORBED, AND THE COST IS
BASELINES RATHER THAN CODE.** `src/` needed no edit at all. What it cost was
**92 of 104 baselines**, because the two rules reach every screen that renders
either a `HeaderBg` or a bare `StatusBar` — measured at Gate 46, not estimated
from a filename prefix:

| family | walk states | mechanism | Δ height |
|---|---|---|---|
| `/` + its 3 non-default tabs | 4 | `HeaderBg` | +22 |
| `/finance` + its 4 non-default tabs | 5 | `HeaderBg` | +22 |
| the 9 holding routes | 9 | bare `StatusBar` in flow | +4 |
| `/finance/holding/fd` overlays | 3 | bare `StatusBar` | +4 |
| `/finance [tab:transactions]` overlays | 2 | `HeaderBg` | +22 |
| `/transfer`, `/more`, `/steward` | 3 | **neither** | **0** |

23 of 26 walk states × 2 viewports × 2 themes = **92**, and the suite failed on
exactly those 92 with the other 12 byte-identical. The 12 are the three
`ComingSoon` routes, which render no status bar at all — they are the control
group that proves the attribution.

**THE +4 HALF IS THE ONE THAT WOULD BE MISSED.** `StatusBar` is not only used
inside `HeaderBg`: `HoldingDetailScreen` renders it directly, in flow, above a
`HeaderDefault`. So a change described as "the header grew" in fact reaches
twelve screens that have no `HeaderBg` on them.

**ONE MVP RULE'S FLOOR MOVED, AND IT STILL BEHAVES CORRECTLY.** Gate 44-B's
standalone rule is `min-height: env(safe-area-inset-top, 0px)` on
`.mn-status-bar` with deliberately NO `height`, so the box floors at whatever
the bar naturally occupies and rises to the inset when the inset is larger. The
DS now declares `height: 44px`, so that floor is **44 rather than 40**. The
`max(natural, inset)` behaviour the rule was written for is unchanged, and the
MVP rule needed no edit — but the number it floors at is now the DS's, which is
the outcome G18 was asking for.

#### The Figma provenance for Gate 44's `Header/bg` read

Established by `mcp__figma-local__get_metadata` against the live desktop
selection, before that server disconnected later in the session:

| node | id | box |
|---|---|---|
| `Header/bg` — variant `Type=No search bar` | **`390:639`** | 375 × 112 |
| `img/bg01` — the artwork slot | `390:640` | 375 × 112 at y=0 |
| `Status Bar` | `390:641` | **375 × 44 at y=0** |
| `Frame 442` — the content row group | `390:642` | 375 × 50 at y=52 |
| `header` — avatar + greeting | `390:644` | 197 × 32 |
| `Frame 278` / `Field` — the SEARCH ROW, `hidden` in this variant | `390:648` | 375 × 44 |

**THE ARTWORK AND THE STATUS BAR BOTH START AT y=0 AND THE ARTWORK IS THE FULL
112**, which is the geometric statement that the status bar sits OVER the
artwork rather than above it — the arrangement Gate 44 reproduces with the real
system bar in place of the drawn one.

**THE OVERLAY TOKEN IS `surface/Overlay/default` = `#0d0f1199`**, read from the
same selection via `get_variable_defs`. It resolves to
`--mapped-surface-overlay-default`, declared at BOTH `:root` and
`[data-theme="dark"]` with the same value in the pinned v2.0.1 `globals.css` —
so it is theme-invariant and needs no dark-mode handling. Rendered check:
`rgba(13, 15, 17, 0.6)`, i.e. `#0d0f11` at alpha `0x99`.

#### One deliberate COPY divergence from Figma — the Apply button, Gate 44

**COPY-LEVEL ONLY. THE NUMBER IS IDENTICAL; THE WORDS AROUND IT ARE NOT.**
Recorded here rather than silently resolved, on the same convention as the
`Transaction Merchant` / `Transaction Amount` divergence below.

| | |
|---|---|
| Figma prints | `Apply Filter (15)` |
| the app prints | `Apply Filter · 15 results` |
| what N counts | **unchanged** — rows the pending filter matches |

**THE SEMANTICS WERE VERIFIED AND DELIBERATELY NOT TOUCHED.**
`TRANSACTION_FILTER_APPLIED` over the 23-row ledger returns 15, and the frame
prints 15; a count of facets changed would print 2 and a count of options
selected would print 4. So the number is a ROW COUNT and Figma agrees. Gate 44
changed only the unit.

**WHAT WAS WRONG WITH THE PARENTHESISED FORM.** At the screen's new opening
state the button read `Apply Filter (23)`, which parses as "23 filters" at
least as readily as "23 rows" — and a bare bracketed integer on a button is a
badge convention, i.e. a count of the things the button acts ON, which here
would be filters. Naming the unit is the whole change.

**THE THREE FORMS, ALL MEASURED ON ONE LINE AT BOTH VIEWPORTS** (Poppins
600 14px/16px, longest run 160.77px inside a 343px button at 375 and a 398px
button at 430 — line-box count 1 in every case):

| N | label |
|---|---|
| 0 | `Apply Filter · No results` |
| 1 | `Apply Filter · 1 result` |
| n | `Apply Filter · n results` |

Zero reads as a warning rather than as arithmetic, and the button stays enabled
because applying a filter that matches nothing is still a legal act. `1 result`
is handled rather than left to the plural, which is the classic tell of a count
pasted into a fixed string.

**N INCLUDES THE SEARCH TERM, which Figma cannot adjudicate** — the mockup's
search box is empty, so both readings print 15 there. Gate 43's judgment stands:
including it makes this literally the same `filterTransactions(...)` call the
ledger makes, so N is the number of rows the user will actually see.

#### The Figma provenance for Flow 8's sheet, recorded here because nothing else records it

**THE SHEET'S NODE ID HAD NEVER BEEN WRITTEN DOWN ANYWHERE.** Established at
Gate 43 by `mcp__figma-local__get_metadata` against the live desktop selection:

| node | id | box |
|---|---|---|
| `Finance_Transaction02` — the product frame, a COMPONENT INSTANCE | **`1266:14329`** | 375 × 812 |
| `Bottom Sheet` — the overlay wrapper (scrim + panel) | **`I1266:14329;825:6146`** | 375 × 812 |
| `Bottom Sheet` — the PANEL itself | **`I1266:14329;825:6148`** | 375 × 609 at y=203 |
| `Blanket` | `I1266:14329;825:6147` | 375 × 812 |

**`Finance_Transaction02` IS NOT THE SHEET; IT CONTAINS IT.** The sheet is a
child frame of the product frame, which is what the prompt suspected and what
the metadata confirms.

**DOCUMENT IDENTITY — SETTLED, AND THE TAB LABEL IS A RED HERRING.** The Figma
desktop tab reads `casestudy_tekucheong_Mas…` while the supplied URL says
`casestudy_02`, which raised the question of whether two different documents
were in play. They are the same document, and **no file key was needed to show
it** — no local tool returns one, so the identification is by content:

- **The sheet's box matches this register's own §2 `G1` row exactly.** `G1` was
  written from an earlier Figma read and records *"F8's filter sheet is 375×609
  at y=203"*. The Gate 43 metadata read returns `I1266:14329;825:6148` at
  **375 × 609, y=203** — the same three numbers, independently arrived at.
- **The node id resolves.** `1266:14329` exists in the open document and is
  named `Finance_Transaction02`, which is the id the supplied URL names.
- **The variable namespace matches** the one this register was built against —
  `Scale/*`, `Border Radius/*`, `text/*/*`, `surface/*/*`, `body/*`,
  `Dropshadow_*`, `Neutral01`/`Neutral02`.

§1 of this document records the file key as **`v9MI8jxTaXiJA234Hkanlf`**, which
is the key in the supplied URL. That is consistent, but it is EVIDENCE ONLY: it
was recorded in an earlier session and no Gate 43 tool call re-derived it. The
content match above is the load-bearing part.

**FIGMA'S OWN INSTANCE-VS-MAIN-COMPONENT WARNING, RESOLVED.** The Inspect panel
flags that *"the text in this instance differs from the main component"*. What
differs is **the fourth facet's label**. Figma layer names on an instance come
from the MAIN COMPONENT while the rendered text is the instance's override, and
the two disagree at exactly one node:

| node | layer NAME (main component) | rendered TEXT (instance) | width |
|---|---|---|---|
| `I1266:14329;826:7210` | `Transaction Merchant` | "Transaction Merchant" | 136 |
| **`I1266:14329;826:7475`** | **`Transaction Merchant`** | **"Transaction Amount"** | **126** |

So the main component labels BOTH the third and fourth groups "Transaction
Merchant" — a copy-paste in the main component — and the mockup instance
corrects the fourth to "Transaction Amount". The 10px width difference is
consistent with the shorter string. **Per standing convention the instance
wins**, so the app ships "Transaction Amount"; the divergence is reported here
rather than silently resolved. Every other text node's name and content agree.

This was established from layer-name provenance, not by opening the main
component — the local tools cannot address it without Teku selecting it, per the
addressing limitation noted above.

**THE `I…;…` FORM CANNOT BE ADDRESSED BY THE LOCAL FIGMA TOOLS.** Every
`mcp__figma-local__*` tool constrains `nodeId` to `^\d+[:-]\d+$`, which rejects
instance-child ids; only the remote server's schema accepts them, and the remote
is prohibited by standing instruction. So sub-node reads must go through the
DESKTOP SELECTION (call the tool with no `nodeId`), and a request to read one
specific child of an instance requires Teku to select it. Worth knowing before
planning a Figma read around child ids.

### Two further entries — B1 and B2, opened at MVP Gate 41-B

**THE `U` COLLISION THAT FORCED THIS LETTER IS RESOLVED AS OF GATE 43.** This
paragraph originally read that §7 "Unverifiable / needs Teku" runs **U1–U6**
while §2a's "Two new entries" ran **U1–U2** for `Sheet`, so a bare `U`-number
meant two different things depending on the section — and it deferred the
renumber to the review thread on the grounds that renumbering a live series is
not a cosmetic edit. Gate 43 carried out that renumber: the `Sheet` pair is now
**G13/G14**, in the register series it always belonged to.

**`U` NOW MEANS EXACTLY ONE THING — §7, and only §7.** A bare `U`-number is
unambiguous again, so the "always write §2a U1 or §7 U1" instruction that stood
here is retired rather than merely satisfied.

**`B1`/`B2` KEEP THEIR LETTER, DELIBERATELY.** They were opened at Gate 41-B and
closed by DS v2.0.0; renaming a closed pair buys nothing and would break the two
dated gate records that cite them. **`G` is the series a NEW register entry
joins** — that is now the standing rule, set by G11/G12 and confirmed by
G13/G14.

**BOTH WERE FOUND BY READING FIGMA, NOT BY READING THE DS**, which is why the
original sweep missed them: that sweep asked whether each component had the
SLOTS a flow demanded, and both of these are about a component's own GEOMETRY.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **B1** | *(none exists)* | An **applied-filter chip**: a dismissible pill summarising one facet — `label` plus a trailing ✕. | `component-gap` | **8** | Figma draws it at `888:10849` — white ground, `Dropshadow_default`, `pl 12 / pr 8 / py 4`, `gap 4`, radius 8, `body/caption-semibold` on `Neutral02` `#6b7280`, trailing 12px `close` glyph, **24px tall**. **No pinned DS component can render it.** `Chips`: `icon` is documented "leading glyph" and renders BEFORE the label — no trailing slot and no `onClick` — and `.mn-chips` is `padding: 0 var(--brand-scale-100)`, i.e. **16px** tall against 24. `FilterChip` HAS `iconRight` + `onClick` but is the SHEET's toggle (`filter/chips/toggle`): `padding: 12px 16px` = **40px** tall, bordered and transparent. `Tag` has `iconAfter` + `onClick` but is `padding: 4px 2px`, radius 4 |
| **B2** | `Field` | **Fill the content column.** Figma's search field is **343 wide** — the whole 375−32 gutter. | `prop-gap` | **8** | `.mn-field` declares a hard `width: 240px`, and `FieldProps` exposes no `sizing` / `isFullWidth` / `width`. Measured live on `/finance [tab:transactions]`: the field renders `[16, 158, 256, 204]` — **240 wide in a 343 column, at 375 AND at 430**. The only `width` escape in any `.mn-field*` rule is `.mn-field--compact { width: auto }`, which also forces `justify-content: center` and is documented as the "square, icon-only field (no text/label)" — it cannot carry a placeholder |

**B1 IS NOT "FIGMA USED THE WRONG COMPONENT", AND THAT DECIDES HOW IT GETS
FIXED.** Inventory **A9** already records that Figma builds these chips out of
`Field` instances. Read together with this entry, that says the DESIGNER was
improvising too — the Figma library has no applied-filter chip either, so the
frame reached for the nearest available pill. The fix is therefore a genuinely
NEW component on both sides, not a re-binding of an existing one.

**MVP GATE 41-B SHIPPED THE MODEL AND STOPPED AT THE APPEARANCE, PER RULE 3.**
The chip COUNT, ORDER and LABELS now match Figma exactly — three chips,
`All` / `This Month` / `RM 0 - 500`, no facet prefixes, payee appearing only
when set — because that is data and needs no primitive. The white pill and the
dismiss ✕ were NOT approximated in MVP CSS, because that would be defining a
primitive here.

**B2 IS THE SAME SHAPE AS THE `CardBalance` FINDING, AND THE PRECEDENT IS
BINDING.** MVP Gate 26 recorded `CardBalance` as pinned at its own
`max-width: 172px` with "no fill or sizing prop", declined to override it from
the consumer, and waited for **DS v1.11.0** to add `sizing="fill"` — which Gate
33 then adopted. `Field` wants the identical prop for the identical reason. An
MVP-side `.mn-field { width: 100% }` override is precisely what Gate 13 REMOVED
on measurement, on the grounds that it masks the DS's ownership of geometry.

**NEITHER RE-LITIGATES `not-a-gap`.** That table clears `Field` for "search with
leading glyph + trailing filter button" — SLOTS — and `Chips` was only ever
examined for its LEADING glyph (**G9**). Width and a trailing dismiss were never
asked of either.

---

### Two further entries — G19 and G20, landed at MVP Gate 46

**BOTH WERE FOUND DS-SIDE AND REGISTERED IN THE DS DOCS AT GATE 45. THEY LAND
HERE SO THE `G`-SERIES IS NOT SPLIT ACROSS TWO REPOS.** The register is this
repo's document — see the CLAUDE.md warning about bare `G`-numbers — and a
G-number that exists only in the DS repo is a number nobody here can look up.
**NEITHER IS FIXED AT THIS GATE**, and the reason differs for each.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G19** | `SelectTransfer`, `SelectWalletAccount` | **Fill the content column** — the same demand G15 made of `Select`. | `prop-gap` | *(none yet)* | Both declare an identical hard `width: 320px` carrying the identical comment *"Figma demo width; caller-controllable"* — `SelectTransfer.css:9` and `SelectWalletAccount.css:16` — and **neither exposes `sizing` nor `className`**, so the comment's claim is unmet on both. Verified at Gate 46 against the pinned v2.2.0 `.d.ts`: zero matches for either prop on either component. **Neither composes `Select`**, so G15's fix did NOT reach them by inheritance — confirmed, zero imports from `../Select` in either `.tsx` |
| **G20** | `HeaderBg` | **The `default` (search-bar) variant is ~7px short** — renders **166** against Figma's **173**. | `shape-mismatch` | *(none yet)* | Registered DS-side at Gate 45; the shortfall lives in the search `Field`'s own box model rather than in either row height, so **G18's two fixed heights did not close it**. Pre-existing and deferred to the hygiene round |

**G19 IS DELIBERATELY NOT FIXED, AND THE REASON IS THAT IT HAS NO VICTIM YET.**
`grep` over MVP `src/` returns **zero** consumers of either component, so no
consumer has reported them short. G15 was fixed because a real screen rendered
23px short at both viewports and the shortfall was measurable; fixing G19 now
would be shipping a prop ahead of its adopter — the same trap as declaring
`.mvp-column--bleed` before the carousel needed it. The entry exists so that
the day a transfer flow renders one of these, the diagnosis is already written.

**THE PAIR IS ONE ENTRY, NOT TWO, BECAUSE THE DEFECT IS ONE COPY-PASTE.**
Identical declaration, identical comment, identical missing pair of props. A DS
fix that closes one and not the other would be a half-fix of exactly the shape
CLAUDE.md warns about, so they are registered together to make that visible.

**G20 WAS NOT RE-MEASURED IN THIS REPO, AND THAT IS STATED RATHER THAN
GLOSSED.** `HeaderBgVariant` is `'default' | 'noSearchBar' | 'compact'`, and
this app renders `noSearchBar` on the Homepage and `compact` on Finance —
**zero instances of `default`**, verified at Gate 46 by reading both call
sites. So the variant G20 concerns is unreachable from the MVP's walk, no
baseline can see it, and the 166/173 figures are carried from the DS-side Gate
45 measurement rather than confirmed here. Re-derive them in the DS repo before
acting on them.

### One further entry — G21, `Select`, opened at MVP Gate 46 building the merchant push

Found by BUILDING the push, not by reading either source: the trigger works and
announces itself wrongly.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G21** | `Select` | **A trigger mode that NAVIGATES rather than expands** — or, minimally, a way to suppress the combobox expansion semantics when no `menuSlot` is supplied. | `prop-gap` | **8** | `Select.tsx:122` renders `aria-expanded={open}` UNCONDITIONALLY on the input, and `open` is `isOpen ?? uncontrolledOpen`. At `TransactionFilterSheet.tsx` the merchant trigger pins `isOpen={false}` and intercepts `onOpenChange` to push the sheet's second view, so the control **navigates and never expands** — yet it permanently announces `aria-expanded="false"`, i.e. "there is a popup here, currently collapsed". There is no popup. `SelectProps` exposes no `role`, no `aria-*` passthrough and no `className`, so a consumer cannot correct the announcement from outside |

**IT IS A LIE OF PRESENCE, NOT OF STATE, WHICH IS WHY `aria-expanded={true}`
WOULD NOT FIX IT.** The attribute's presence is itself the claim that this
control owns a collapsible popup. A trigger that opens a different view of the
same dialog owns none, and the honest markup is no `aria-expanded` at all —
which is exactly what the component cannot be told to emit.

**THE DS COULD EXPRESS THIS TODAY WITHOUT A NEW PROP, AND THAT IS WORTH SAYING
IN THE ENTRY.** `Select` already computes `showMenu = open && !!menuSlot`
(`Select.tsx:80`), so it knows when no dropdown can ever render. Deriving
`aria-expanded` from that same condition — emitting the attribute only when a
`menuSlot` exists — would close this with no API surface added. Recorded as the
cheapest candidate fix, not as a demand for a particular one.

**NO MVP-LOCAL WORKAROUND WAS WRITTEN, DELIBERATELY.** The available hacks are
all worse than the gap: reaching into the rendered DOM to strip the attribute
from a DS node, or wrapping the control in a `role`-overriding element, both put
this repo in the business of correcting DS accessibility from outside — which is
the same class of act as `.mn-select { width: 100% }`, and would hide the gap
rather than register it. Deferred to the hygiene round.

### Two further entries — G22 and G23, opened at MVP Gate 46 building the multi-select picker

Both found by BUILDING the multi-select merchant picker. **G23 was not
anticipated by the gate's own brief** — it surfaced only when the trigger was
measured with two long names in it, which is why it is here rather than in a
report.

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G22** | `Menu` | **Express multi-select.** A listbox whose options can be selected together must say so. | `prop-gap` | **8** | `Menu.tsx:125-126` emits `role="listbox"` and `aria-label={listAriaLabel}` and **nothing else** — no `aria-multiselectable`, and `MenuProps` exposes no prop that would produce one. The merchant picker is genuinely multi-select (two rows carry `aria-selected="true"` simultaneously, measured), so the listbox currently announces single-select semantics while behaving as multi-select. `MenuItem` is fine: it already emits `role="option"` + `aria-selected` (`MenuItem.tsx:74-75`), so only the container's declaration is missing |
| **G23** | `Select` | **Ellipsis, or a seam to add one.** A trigger whose value can exceed its box must truncate legibly. | `prop-gap` | **8** | `.mn-select__input` (`Select.css:73-82`) sets `width`, `min-width`, `border`, `background`, `outline`, `padding`, `color`, `caret-color`, `font-family` — and **no `text-overflow`**, so the computed value is `clip`. Measured at Gate 46 with two payees selected ("Bio Lab Laboratories, Caring Pharmacy"): at **375** the input is `scrollWidth` **309** against `clientWidth` **259**, i.e. **50px overflowing and cut mid-glyph with no ellipsis**; at **430** it is 314 against 314 and fits. `SelectProps` exposes no `className` and no style passthrough, so a consumer cannot add `text-overflow` from outside |

**G22 WAS NOT WORKED AROUND BY INJECTING THE ATTRIBUTE, DELIBERATELY.** Setting
`aria-multiselectable` onto a DS-rendered node from MVP code — by ref, by effect
or by wrapper — is this repo correcting DS accessibility from outside, the same
class of act as `.mn-select { width: 100% }`. It would also be invisible to the
DS's own tests, so the gap would stop being reportable while still being real.
**The behaviour ships regardless**: selection is announced per row through
`aria-selected`, which is correct and is what a screen reader reads on focus;
what is missing is only the container's up-front declaration that more than one
may be chosen.

**G23 IS THE SAME SHAPE AS G15 AND IS NOT CLOSED BY IT.** `sizing="fill"` fixed
how WIDE the control is; it did nothing about what happens when the value inside
exceeds that width. **No MVP-local
`.mn-select__input { text-overflow: ellipsis }` was written**, for the reason
that rule would target a DS internal; and no JS truncation was written either,
because a character budget is a literal that cannot be responsive and would
differ between the two viewports by construction.

**THE VIEWPORT POLARITY IS INVERTED AGAINST EVERY PRIOR FINDING OF THIS SHAPE,
AND THAT IS THE PART TO REMEMBER.** Gates 13, 26 and 33 all established
"375 hides it, 430 reveals it" — the arithmetic accident of the narrow column,
the right-edge clip, the `max-width` cap that only binds when the track is
wide — and 430 was added to the suite substantially for that reason. **G23 runs
the other way: 375 reveals it (309 against 259) and 430 hides it (314 against
314).** A session reaching for the established heuristic and checking the wide
viewport first will conclude there is no defect.

**IT NEEDS TWO SELECTIONS. A SINGLE MERCHANT CANNOT CLIP — MEASURED, NOT
ASSUMED.** All 18 payee names were ranked by rendered width in the input's own
computed font (`normal 400 16px/24px Poppins, sans-serif`) via canvas
`measureText`, and the widest was then VERIFIED by actually selecting it alone:

| | width |
|---|---|
| `Bio Lab Laboratories` — longest of the 18 | **160.88 px** |
| `Caring Pharmacy` — 2nd | 140.70 px |
| `Rachum Greene` — 3rd | 129.90 px |
| the input's `clientWidth` at 375 | **259 px** |

Selected alone, the trigger reports `scrollWidth` **259** against `clientWidth`
**259** — no overflow, at either viewport. So the longest single name clears the
box by ~98px and **no one-merchant selection can clip**. G23 is reachable only
from **two or more** selections at 375, and only when their joined length
exceeds 259px — `Bio Lab Laboratories, Caring Pharmacy` does at 309; two short
names do not. **That makes it an edge case rather than the control's default
state**, which is a materially lower severity than the first measurement alone
suggested and should be weighed when scheduling the fix.

#### The applied-chip row was measured too, and it is NOT a gap — no G24

The chip row carries the same joined string as ONE chip, and Gate 41 measured
that row's overflow behaviour against exactly this case without ever seeing a
real multi-name chip. Measured now, with `Bio Lab Laboratories, Caring Pharmacy`
applied:

| | 375 | 430 |
|---|---|---|
| `.mvp-transactions__chips` `scrollWidth` / `clientWidth` | 375 / 375 | 430 / 430 |
| max reachable `scrollLeft` | **0** | **0** |
| `.mn-filter-chip` width | 273 | 273 |
| `.mn-filter-chip__label` `scrollWidth` / `clientWidth` | 237 / 237 | 237 / 237 |
| row height, one merchant → two | **24 → 24** | **24 → 24** |
| dismiss button count / visible / hit-tested | 1 / true / **true** | 1 / true / **true** |
| dismiss accessible name | `Remove payee filter (Bio Lab Laboratories, Caring Pharmacy)` | identical |

**It neither wraps, scrolls nor clips**: `flex-wrap: nowrap` with the chip at
273 inside a 375 row leaves **102px of headroom**, the row's `overflow-x: auto`
is present but never engaged (`scrollLeft` cannot leave 0), and the row height
is unchanged from the single-merchant case. The dismiss affordance sits fully
inside the viewport at x=268.8 and `elementFromPoint` at its centre returns the
dismiss button itself, with the full "Remove &lt;facet&gt; filter (&lt;value&gt;)"
name intact.

**SO THE ROW IS FINE AND THE TRIGGER IS NOT, ON THE SAME STRING — WHICH IS THE
USEFUL COMPARISON.** The chip renders in `type-body-caption-semibold` (smaller
than the trigger's 16px body) inside a box free to size to its content, where
the trigger is a fixed-width `<input>` in 16px. Same text, 237px in one place
and 309px in the other. Gate 41's scroll provision is real and simply is not
needed at two payees; it would engage at a higher count, which is not a defect
today and was not fabricated into one.

---

### Three further entries — G25, G26 and G27, all `Icon`, opened at MVP Gate 49 building the transaction detail sheet

**ALL THREE ARE THE SAME SHAPE AS G16 — AN ASSET GAP, NOT A PROP GAP.** The
composition point exists in every case; there is simply nothing in the registry
to put in it. G16 (`storefront`) is the precedent and it closed in one DS
release by adding one SVG.

**THE REGISTRY WAS COUNTED, NOT QUOTED.** 103 entries at the pinned v2.2.0,
derived by counting the `ICONS` object's own assignment-shaped keys rather than
trusting a prose figure — the correction G16 already records against its own
stale 101/102:

```bash
git show v2.2.0:src/components/Icon/icons.ts | awk '/^export const ICONS/,/^\}/' | grep -cE "^  [A-Za-z0-9_]+:"
```

| # | Component | Demand | Tag | Flows | Evidence |
|---|---|---|---|---|---|
| **G25** | `Icon` | **`link_off`** — the "Unlink receipt" affordance's leading glyph. | `component-gap` | **9** | Figma draws `link_off` on the second of the two buttons on the receipt card (`1266:14279`, Frame 544). The registry carries **`link` and no `link_off`** (grep over `Icon/icons.ts`: 1 and 0). **`link` MUST NOT BE SUBSTITUTED** — it is not a near-miss, it states the OPPOSITE of what the button does, which is worse on a destructive-ish control than no glyph at all. Shipped TEXT-ONLY at Gate 49; the sibling "View" button keeps its `visibility` glyph, which does exist |
| **G26** | `Icon` | **`list_alt`** — the Transaction info block's Category row. | `component-gap` | **9** | Figma binds it at `I1266:14278;1028:10035`, read directly as main-component node `1028:10035` -> child `list_alt`. Zero matches in the registry. **WORKED AROUND FROM DATA, NOT SUBSTITUTED**: the row draws the CATEGORY'S OWN glyph off `TRANSACTION_CATEGORIES[].icon` (`icon_grocery` for the walked row), which this app already stores for exactly this purpose. The divergence is that Figma's glyph names the FIELD and this one names the VALUE |
| **G27** | `Icon` | **`credit_card`** — the Transaction info block's Payment Method row. | `component-gap` | **9** | Figma binds it at `I1266:14278;1028:10048` -> `1028:10048` -> child `credit_card`. Zero matches. Worked around the same way as G26: the row draws the bank holding's own `icon` field, which is `icon_bank`. Note the same row's VALUE also diverges — Figma prints "Monarch Trust", a name that exists nowhere in this app's data, and the app derives `bank` (`"Monarch Bank"`) instead. That half is a Figma-side copy defect, not a DS gap |

#### The reason all three are `component-gap` and none is `prop-gap`

`Icon` exposes `name` and `size` and nothing else, and `IconName` is
`keyof typeof ICONS` — so an absent asset is not a prop that is missing, it is a
NAME THAT DOES NOT TYPE-CHECK. There is no seam a consumer could take, and no
`className`, `style` or slot through which one could be supplied from here.
That is what makes the MVP-side answer "leave it out or derive a real one",
never "inject one".

#### Two dispositions, and the difference is deliberate

**G25 SHIPS WITH THE SLOT EMPTY. G26 AND G27 SHIP WITH A DERIVED GLYPH.** That
is not inconsistency; the two cases differ in whether the app already holds a
true answer.

- For **G25** there is no other glyph in the app that means "unlink". Anything
  put there would be a guess, and the nearest candidate actively misleads.
- For **G26** and **G27** the app already stores an icon for the thing the row
  is about — `TRANSACTION_CATEGORIES[].icon` and `BankHolding.icon` — so the row
  can be drawn from data rather than from a substitution table. That is the
  distinction G16 drew when it refused a "near-miss glyph": what is forbidden is
  picking a lookalike for the DRAWN one, not deriving a correct one from the
  record the row describes.

**WHEN THE THREE ASSETS SHIP, ONLY G25 CHANGES THE MVP.** G26 and G27 would then
be a design call — keep the data-derived glyph, which names the VALUE, or switch
to Figma's generic one, which names the FIELD.

**THAT PREDICTION WAS HALF RIGHT AND THE ASSETS HAVE NOW SHIPPED — see the
closure block immediately below.** G25 did change the MVP, as predicted. The
design call on G26/G27 was put to Teku at the Gate 49 close and answered
"Figma's generic one", so **all three changed the MVP**, not one. The prediction
was not wrong about the mechanics; it simply could not know which way the call
would go, and it should not have implied the default was to keep what shipped.

#### All three CLOSED at MVP Gate 50-A — DS v2.3.0 shipped all three, adopted here at v2.3.0

| # | Status | What closed it | Verified in this repo |
|---|---|---|---|
| **G25** | **CLOSED** | `link_off` added to the `Icon` registry | Present in BOTH resolution paths, checked separately because the Vite alias compiles the sibling SOURCE while `tsc` reads the pinned DIST: sibling `src/components/Icon/icons.ts:179`, and `dist/components/Icon/icons.d.ts:326`. Adopted as `leadingIcon={<Icon name="link_off" size="m" />}` on the "Unlink receipt" `Button` in `TransactionDetailSheet.tsx` — the ONE render call site, established by grepping `src/` rather than taken from a carried list. The slot was EMPTY before, never filled with `link` |
| **G26** | **CLOSED** | `list_alt` added to the `Icon` registry | Sibling source `icons.ts:180`, dist `icons.d.ts:332`. Adopted as a LITERAL `icon="list_alt"` on the Transaction info Category row, replacing the data-derived `category.icon` (`icon_grocery` on the walked rows) |
| **G27** | **CLOSED** | `credit_card` added to the `Icon` registry | Sibling source `icons.ts:187`, dist `icons.d.ts:362`. Adopted as a LITERAL `icon="credit_card"` on the Payment Method row, replacing the data-derived `account.icon` (`icon_bank`). The row's VALUE divergence is UNCHANGED and is not closed by this — Figma still prints "Monarch Trust" and the app still derives `bank` (`"Monarch Bank"`), which was always a Figma-side copy defect rather than a DS gap |

**THE REGISTRY WENT 103 → 106, COUNTED IN BOTH PATHS AND NOT QUOTED.** The
sibling source and the pinned dist agree, and the dist count is over DISTINCT
keys so a duplicated entry could not inflate it:

```bash
git show v2.2.0:src/components/Icon/icons.ts | awk '/^export const ICONS/,/^\}/' | grep -cE "^  [A-Za-z0-9_]+:"   # 103
git show v2.3.0:src/components/Icon/icons.ts | awk '/^export const ICONS/,/^\}/' | grep -cE "^  [A-Za-z0-9_]+:"   # 106
grep -oE "^\s+readonly [A-Za-z0-9_]+:" node_modules/@monarch/design-system/dist/components/Icon/icons.d.ts | sort -u | wc -l   # 106
```

**THE MATERIAL SUBSET WENT 67 → 70, AND IT IS A DIFFERENT COMMAND.** All three
new glyphs are `@material-design-icons/svg/round/*`, so the custom-asset count is
unmoved at 36 and 106 − 70 = 36 closes. Conflating the two counts is a real trap
that had propagated into `CLAUDE.md`; it is corrected there at this gate.

**G26 AND G27 WERE THE DESIGN CALL, AND IT WENT TO THE FIELD READING.** Teku
ruled at the Gate 49 close that the three info rows are ONE GRAMMAR — a calendar,
a list, a card, each naming its FIELD — and that a shopping cart beside
"Category" breaks the pattern the calendar sets one row above. So the workaround
was not merely replaced, it was REVERSED: the rows now pass literals where they
passed expressions reading the record. **Do not reintroduce value glyphs.**

**THE WORKAROUND WAS STILL THE RIGHT CALL WHILE IT STOOD**, and that is worth
keeping rather than tidying away. It drew a correct glyph from data the app
already held, which is categorically different from picking a lookalike for the
drawn one — the distinction G16 established. A gap worked around from data
leaves nothing misleading on screen while it is open.

**PIXEL CONSEQUENCE, MEASURED RATHER THAN ASSUMED, AND IT SPLIT BY STATE.** The
adoptions moved exactly 8 of 112 baselines, and decoding each capture against its
predecessor shows the three glyphs do NOT all reach both states:

| baselines | differing px | bbox @375 | cause |
|---|---|---|---|
| `finance-transactions-detail-{375,430}-{light,dark}` | 446 / 444 | `[17, 678, 34, 734]`, two row runs | **G26 + G27 only.** An 18px-wide column at the left gutter, in two runs — the two glyph slots. The unchanged Date calendar sits above and is correctly absent |
| `finance-transactions-detail-linked-{375,430}-{light,dark}` | 1066 / 1069 | `[209, 669, 330, 685]`, ONE row run | **G25 only.** The info-row glyph column (x 17–34) does not appear in this diff at all, because the linked panel is at its viewport cap and the info rows sit BELOW the scroll fold — so `list_alt` and `credit_card` are not in that capture |

That second row is the non-obvious one: a state can adopt a glyph and not
photograph it. The single row run also proves the Unlink label did not wrap when
the button gained a leading icon — a wrap would have produced two runs and a
taller bbox.

**THAT CALL IS RECORDED IN `CLAUDE.md`, NOT IN THE FLOW INVENTORY.** Gate 49 wrote
it into `MONARCH-MVP-PHASE5-FLOW-INVENTORY.md` and the edit was REVERTED IN FULL:
that document records what the Figma says, not what was built, and is ruled left
alone permanently. A divergence between the mockup and the code belongs in
`CLAUDE.md`.

#### Not registered, because it is not a gap

**`Sheet` NEEDED NOTHING FOR THE 966-TALL FRAME.** Figma's linked state is drawn
897 of panel on an 812 Blanket (register **S2**), and the ruling was to cap at
the viewport and scroll internally. `Sheet` already does both, with no prop
passed: `.mn-sheet__panel` caps at `calc(100dvh - var(--brand-scale-1100))` and
`.mn-sheet__content` is the one scroll region with the bar hidden in both
spellings. Measured at Gate 49 through a Playwright-launched Chromium at DPR 2,
identical in both themes and at both viewports — panel **764** (= 812 − 48, the
cap exactly), content `clientHeight` **641** against `scrollHeight` **775**,
`scrollTop = 200` clamping to **134**, and `offsetWidth − clientWidth` = **0**.
The unlinked state hugs at **614** (375) / **590** (430) and does not overflow.

**`ListItem` NEEDED NOTHING TO BECOME A BUTTON EITHER.** `onClick` already
switches the root element, and `.mn-list-item` already carries the whole reset —
`background: none`, `border: none`, `padding: 0`, `font-family: inherit`,
`text-align: left`, `width: 100%` — plus a `:focus-visible` ring. Proven by
negative control at Gate 49: with and without `onClick`, every geometric and
painted property of the row was identical at both viewports in both themes, the
sole delta being the container's computed `font-size` (16px -> 13.333px), which
paints nothing because every text node inside carries an explicit `type-*` class.
An MVP-local `width: 100%` was written, measured against `ListItem.css:5`, found
redundant and deleted.

## Summary

- **28 of 28 screens read.** **40 DS components read in source**, `.tsx` and `.css`.
- **DATED RECORD, GATE 43: 14 register entries** — 2 `component-gap`,
  11 `prop-gap`, 1 `token-gap`. (G11 and G12 were added at MVP Gates α and D,
  and **G13/G14 at Gate 43** — the latter pair renumbered there out of a
  colliding `U1`/`U2`, see §2a — all after the original sweep, which reported
  12.)
- **DATED RECORD, GATE 44: 17 register entries** — 2 `component-gap`,
  **14** `prop-gap`, 1 `token-gap`. G15 and G16 were added at Gate 43 building
  the filter sheet, and **G17 at Gate 44** making the app installable-clean.
  G16 is the second `component-gap`; G15 and G17 are `prop-gap`.
- **DATED RECORD, GATE 44-B: 18 register entries** — 2 `component-gap`,
  14 `prop-gap`, 1 `token-gap`, **1 `shape-mismatch`**. **G18 was added at Gate
  44-B**, reading `Header/bg`'s full vertical spec. It is the first register
  entry tagged `shape-mismatch`; the 8 `shape-mismatch` items counted two
  bullets below are sweep findings that were never given G-numbers, and G18 is
  not one of them.
- **CURRENT, GATE 46: 23 register entries, of which 3 are CLOSED and 20 are
  open.** **G19–G23 landed** — G19/G20 from the DS docs so the series is not
  split across repos, G21 found building the merchant push, G22/G23 found
  building the multi-select picker; **G15, G16 and G18 were marked CLOSED** by
  DS v2.1.0 and v2.2.0 and adopted at this gate.

  **THE ARITHMETIC, from the Gate 44-B baseline of 18:**

  | | entries | `component-gap` | `prop-gap` | `token-gap` | `shape-mismatch` |
  |---|---|---|---|---|---|
  | Gate 44-B | 18 | 2 | 14 | 1 | 1 |
  | + G19 (`prop-gap`) | 19 | 2 | 15 | 1 | 1 |
  | + G20 (`shape-mismatch`) | 20 | 2 | 15 | 1 | 2 |
  | + G21 (`prop-gap`) | 21 | 2 | 16 | 1 | 2 |
  | + G22 (`prop-gap`) | 22 | 2 | 17 | 1 | 2 |
  | + G23 (`prop-gap`) | **23** | **2** | **18** | **1** | **2** |
  | + G25 (`component-gap`), Gate 49 | 24 | 3 | 18 | 1 | 2 |
  | + G26 (`component-gap`), Gate 49 | 25 | 4 | 18 | 1 | 2 |
  | + G27 (`component-gap`), Gate 49 | **26** | **5** | **18** | **1** | **2** |

  5 + 18 + 1 + 2 = **26** ✓. Closures do not decrement these columns — a closed
  entry keeps its tag and its number, so **G16** is 1 of the `component-gap`,
  **G15** 1 of the `prop-gap`, and **G18** 1 of the 2 `shape-mismatch`.

  **TWO OF THE NUMBERS IN THAT TABLE ARE WRONG, AND THE TABLE'S OWN PROSE IS
  WHAT CONTRADICTS THEM — found at Gate 50-A by deriving from the entry set
  rather than continuing the tally.** The `component-gap` column reads 5 while
  the paragraph two below it names **six** members: G16, plus G1 and G2 ("the
  column's other two members"), plus G25/G26/G27. `prop-gap` absorbs the missing
  one and reads 18 against a derived 17. The SUM was right at every step, which
  is exactly why it survived: a running tally that is checked only against its
  own total cannot see a unit moved between two of its columns.

  The error predates the three additions — it is already present in the Gate
  44-B baseline row, which reads `component-gap` 2 when G1, G2 and G16 were all
  open and all tagged `component-gap`. **The rows above are left as written**,
  because they are the record of what each gate believed; the corrected figures
  are below.

  ### GATE 50-A, DERIVED FROM THE ENTRY SET

  Not carried forward from the tally. Every `| **Gn** |` row that is an ENTRY
  row (i.e. not a `**CLOSED**` closure row), deduplicated by G-number, with its
  tag read out of the same row:

  | | count | which |
  |---|---|---|
  | **entries** | **26** | G1–G23 and G25–G27 |
  | `component-gap` | **6** | G1, G2, G16, G25, G26, G27 |
  | `prop-gap` | **17** | G3–G9, G11–G15, G17, G19, G21, G22, G23 |
  | `token-gap` | **1** | G10 |
  | `shape-mismatch` | **2** | G18, G20 |

  6 + 17 + 1 + 2 = **26** ✓.

  **CLOSED IS 9, NOT THE 6 A GATE-49-PLUS-THREE COUNT GIVES.** Derived by
  collecting every G-number carrying a `**CLOSED**` marker, across BOTH table
  shapes the document uses plus the one closure written as a heading:

  | closed | where the closure is recorded | shape |
  |---|---|---|
  | **G1**, **G9**, **G10** | the §2a closure table | `\| **Gn** \| tag — summary \| **CLOSED** \|` |
  | **G15**, **G16** | the Gate 46 closure table | `\| **Gn** \| **CLOSED** \| what closed it \|` |
  | **G18** | a `####` heading, no table row at all | heading |
  | **G25**, **G26**, **G27** | the Gate 50-A closure table above | `\| **Gn** \| **CLOSED** \| … \|` |

  **THE THREE SHAPES ARE WHY A SINGLE GREP UNDERCOUNTS**, and both plausible
  greps undercount differently: one anchored on `\| **Gn** \| **CLOSED**` returns
  **5** (it misses the §2a shape, where CLOSED is in the THIRD column, and misses
  G18 entirely), and one that only reads tables returns **8** (it misses G18's
  heading). The number is **9**, and it is only reachable by enumerating the
  shapes first. The count-KEYS-not-lines rule again, on a document instead of on
  a state list.

  **SUPERSEDED AT GATE 50: THERE ARE NOW FOUR CLOSURE SHAPES AND THE NUMBER IS
  10.** §2h closes **G2** in a shape none of the three rows above describes — a
  key/value block whose G-number sits on an `\| entry \|` row while `**CLOSED**`
  sits on a *different* row, `\| status \|`. **Every anchor named above misses
  it**, because all three assume the G-number and the CLOSED marker share a
  line. Re-derived at Gate 50 by enumerating shapes first, as this block
  instructs: A -> G15 G16 G25 G26 G27, B -> G1 G9 G10, C -> G18 (plus the five
  from A), **D -> G2**. Union = **10**.

  **AND THERE IS NOW A SECOND *ENTRY* SHAPE TOO, WHICH THIS BLOCK NEVER HAD TO
  CONSIDER.** §2h declares **G28** in the same key/value form, so its tag lives
  on a following `\| tag \|` row rather than in a tag CELL of the entry row. A
  census that reads the tag out of the entry row finds 26 entries and stops at
  G27 — measured, that is exactly what a first pass at Gate 50 returned before
  the shape was accounted for.

  **THE GATE 50-A FIGURES ABOVE ARE LEFT AS THE DATED RECORD** — they were right
  when written. What rotted is that they sit under `## Summary`, which reads as a
  statement of the CURRENT state; this note is the correction, and §2h's own
  count section carries the live numbers.

  So, **AT GATE 50-A: 26 entries, 9 closed, 17 open.** Open by tag: 1
  `component-gap` (G2), 15 `prop-gap`, 0 `token-gap`, 1 `shape-mismatch` (G20) =
  **17 open**, and 17 + 9 = 26 ✓. **Superseded at Gate 50 — see the note above
  and §2h: 27 / 10 / 17.** The open TOTAL is unchanged at 17 by coincidence, not
  by nothing having happened: G2 closed and G28 opened in the same gate.

  **`token-gap` IS NOW ZERO OPEN**, which no previous tally could show, because
  its only member G10 has been closed since §2a and the running tally never
  counted the §2a closures at all. The Gate 46 line "3 are CLOSED and 20 are
  open" was an undercount for the same reason: G1, G9 and G10 are closures of
  register entries recorded in this document, and there were six, not three.

  **G2 IS THE ONLY OPEN `component-gap` LEFT**, and it is the iOS action sheet
  blocking Gate 50's capture flow. The column went 2 → 5 → 6 and is now back to
  1 open in a single gate, because all three additions were missing SVGs and one
  DS release closed all three.

  **THE `component-gap` COLUMN WENT 2 -> 5 IN ONE GATE, AND ALL THREE ARE
  MISSING ICONS.** That is worth reading as a single item rather than three:
  G25, G26 and G27 are three SVGs, the same shape as the now-closed G16, and one
  DS commit closes all of them. The column's other two members — G1 (a
  bottom-anchored sheet, closed) and G2 (the iOS action sheet, still open and
  blocking Gate 50) — are real components and are not comparable in size.

  **THAT PREDICTION WAS TESTED AND HELD EXACTLY: DS v2.3.0 CLOSED ALL THREE IN
  ONE RELEASE**, whose entire delta outside tests and showcase is six lines in
  `src/components/Icon/icons.ts`. It is the strongest evidence yet for the
  register's own thesis — that an asset gap is cheap to close and expensive only
  to notice. It is also the paragraph whose arithmetic ("2 -> 5") is off by one;
  see the derived census above.

  **THE ENTRY COUNT IS 26 AND THE HIGHEST NUMBER IS G27, BECAUSE 24 IS A
  PERMANENT HOLE.** G24 was reserved at Gate 46 for the applied-chip row, on the
  expectation that a two-merchant chip would overflow it; **it was measured and
  it does not** — 375/375 and 430/430, `scrollLeft` capped at 0, row height
  unchanged, dismiss affordance hit-tested and fully named. That evidence is
  written up under G23 above, and the paragraph four sections up recording that
  there is no G24 STAYS TRUE.

  **GATE 49 FIRST TOOK G24 AND THAT WAS REVERTED.** Re-using a released number
  looks tidy and is not: the sentence explaining why 24 is absent is itself the
  evidence that the chip row was checked and cleared, and re-allocating the
  number deletes that evidence. So the numbering skips it, the entry count and
  the highest number differ by one from here on, and **the next entry opened is
  G28**.

  **FIVE OF THE SIX ENTRIES ADDED THIS GATE ARE `Select` OR ITS RELATIVES** —
  G19 (`SelectTransfer`/`SelectWalletAccount` width), G21 (`aria-expanded`),
  G23 (value clipping), plus the now-closed G15. That concentration is worth
  stating rather than leaving to be noticed: `Select` is the DS component this
  app leans on hardest and the one whose seams are thinnest. A single
  `Select` round in the hygiene gate would close four of them.
  **THE THREE CLOSURES ARE NOT SYMMETRICAL AND SHOULD NOT BE READ AS ONE
  EVENT.** G15 and G16 needed an MVP adoption to close — a prop and a slot fill
  — and were verified by measuring the rendered control. G18 needed **no `src/`
  edit at all** and closed the moment the pin moved; what it cost instead was
  92 of 104 baselines. A closure that changes no code can still be the most
  expensive one in the gate.
- **6 foreign-variable families → `figma-defect`.** The DS is correct on every
  one, and already documents two of them in comments.
- **8 `shape-mismatch` items** needing a design call, not code.
- **The critical path is G1** — a bottom-anchored sheet primitive, blocking
  Flows 8 and 9.
- The single most useful negative result: **`Date range picker` is not a
  calendar.** It is a 56-tall titled date field (`Hydrate`/`Filled`), used as a
  From/To pair on F10 and singly on F11 and F12. Flow 7's "the DS ships no
  calendar and none is built" decision generalises, and what looked like the
  sweep's largest `component-gap` reduces to one missing label prop (**G6**).

**Nothing was fixed. Nothing was staged, committed, pushed or tagged. No branch
was created.**

---

## 2h. Status at MVP Gate 50 (2026-09-09) — the capture surfaces

**Two entries move and one is opened. The register goes 26 entries -> 27, with
`component-gap` reaching ZERO OPEN for the first time in this document's
history.**

### G2 is CLOSED — as MVP-LOCAL COMPOSITION, not as a DS component

**AND THAT IS A DIFFERENT KIND OF CLOSURE FROM EVERY OTHER ONE IN THIS
REGISTER.** G25–G27 closed because the DS grew three SVGs; G15 and G16 closed
because the DS grew a prop and a glyph; G18 closed on a re-pin. **G2 closes
because the answer to "should the DS ship this?" turned out to be NO.**

| | |
|---|---|
| entry | **G2** — the iOS action sheet on F9 `add receipt` |
| status | **CLOSED — built MVP-local at Gate 50** |
| where | `src/flows/finance/components/ReceiptSourcePicker.tsx` |
| ruling | Teku's decision C, settled. Do not reopen |

**THE EVIDENCE THAT DECIDED IT WAS A VARIABLE READ, AND IT IS DECISIVE.**
`get_variable_defs` on the whole overlay `1033:11135` returns **exactly one**
binding — `Blanket/default/default` — and on the grouped rows `1033:11226` it
returns **`{}`**, nothing at all. Every fill, radius, font and colour in that
node is a raw literal. G2's own original entry already said as much
structurally ("drawn entirely as `Group 2/3/4/5`, `Rectangle 3/4`, `Line 1` and
bare `text`"); the variable read confirms it at the token level. **It is a
pasted Apple asset, and a design system does not ship one.**

**WHAT SURVIVED AND WHAT DID NOT.** The SHAPE is a real design decision and was
kept: two source rows joined by a hairline, then a **gap**, then Cancel standing
alone — the gap is what says Cancel is not a third source, and it is what
distinguishes a source picker from a menu. The SKIN is Apple's and was replaced:

| | Figma (raw literal) | shipped (token) |
|---|---|---|
| font | SF Pro Text 17 | Poppins, `type-body-m` / `-semibold` |
| tint | `#007aff` | `--mapped-text-primary-default` |
| panel | `rgba(255,255,255,.8/.9)` + `backdrop-blur(25px)` | `--mapped-surface-elevation-default`, no blur |
| radius | 10 | `--brand-scale-200` (8) |
| hairline | a 1px SVG line | `--brand-scale-25` border |

**THE TINT IS NOT `#046eff`, WHICH THE GATE BRIEF ASKED FOR.** `#046eff` is
`--brand-blue-500`, a RAW brand primitive: it breaches rule 2, and — the
substantive objection — **a raw brand value cannot dark-flip**, so the picker
would have painted mid-blue text on a near-black panel. `--mapped-text-primary-default`
is the semantic token for primary-tinted text and resolves to blue-600 light /
blue-300 dark. The intent survives; the mechanism is the one that survives a
theme.

**SF PRO TEXT DOES NOT EXIST ON THE ANDROID DEVICE THIS APP IS TESTED ON**, so
transcribing the font was never even faithful there — it was a silent fallback
to whatever Android has.

**MEASURED, at 375, DPR 2, through the harness:** panel `x=10, w=355` —
**exactly** Figma's 10/355 — rows **64** against Figma's 61, group
`64 + 1 + 64 = 129`, gap 10, panel bottom 32 from the viewport foot. The rows
are the only divergence and every number in it is a token or a type metric: 61
decomposes as `20 + 21 + 20`, and **20 IS a ramp step** (`--brand-scale-500`),
so the padding is transcribed exactly while Poppins' `body/m` line box is 24
where SF Pro Text's is 21. **The +3 is the type substitution showing through,
not a rounding.**

Two values WERE rounded to the ramp, and both are named: Figma's **34** at the
foot -> **32** (`--brand-scale-800`), and the tile insets **3** -> **4**
(`--brand-scale-100`). Rounding to the nearest step is the DS's own established
move (StatusBar 5->4, BottomNavigation 62->64, Sheet 44->48).

**THE RAMP HAS NO 44 AND NO 50 BUT IT DOES HAVE 10 AND 20** — `--brand-scale-250`
and `-500`. Both were checked before use rather than assumed absent, which is why
the two 10px figures are exact rather than rounded.

### U3 is ANSWERED, and the answer is the one it proposed

> **U3** — G2: is the action sheet a DS primitive at all? It could legitimately
> be an MVP rule-4 composition over `Blanket`. It appears on exactly one screen.
> Building a DS primitive for a single use may be the wrong trade.

**YES — it is a rule-4 composition over `Blanket`, and that is exactly what
shipped.** The question anticipated the ruling a full four gates before it was
made, on the "one screen" argument alone; the variable read then supplied a
second, independent reason that the original question did not have.

### G28 is OPENED — `Modal` hugs where Figma fixes, twice over

| | |
|---|---|
| **G28** | `Modal` — header and footer heights |
| tag | **`shape-mismatch`** — a design call, not a code fix |
| flow | 9 |

**MEASURED at 375, DPR 2, animations settled, against Figma `1048:10593`:**

| | Figma | rendered | |
|---|---|---|---|
| card | x=16, w=343 | **x=16, w=343** | ✓ exact |
| content inset | 16 | **16** | ✓ exact |
| header | 64 | **74** | ✗ **+10** |
| footer | 152 | **128** (74 when empty) | ✗ **−24** |

**THE TWO THAT MATCH ARE THE TWO THAT SETTLE THE MODAL-VERSUS-SHEET QUESTION**,
and they are exact to the pixel. The inner Figma node is NAMED "Bottom Sheet";
its geometry says Modal — 343 wide at x=16, all four corners rounded, no home
indicator — and geometry wins. **The name is the trap**, and this is the second
time in Flow 9 that a Figma layer name has pointed the wrong way.

**ONE CAUSE, TWO DIRECTIONS: Figma FIXES both heights and the DS HUGS them.**
The header is TALLER because the DS's close `IconButton` renders 34 where
Figma's 64-tall header allows a 24px line box; the footer is SHORTER because
`Button` renders ~34 (~38 with a leading icon) where Figma draws 48.

**NO PROP CLOSES IT — enumerated rather than assumed.** `ButtonSize` is
`'s' | 'm' | 'l'` at paddings 4 / 8 / 12, so `l` tops out around 42 and cannot
reach 48. `Modal` exposes no header or footer height.

**THIS IS G18's QUESTION A SECOND TIME.** G18 records `Header/bg` rendering 22px
shorter for exactly this reason. Two instances make it a systemic question —
which geometry does Monarch want, Figma's fixed rows or the DS's hugs? — rather
than two transcription slips. Register them together.

**NOT FIXED HERE, AND NO OVERRIDE WAS WRITTEN.** Forcing either height would be
an MVP-local geometry override on a DS component — the equal-specificity
override Gate 13 removed on measurement.

### One more measured divergence, deliberately NOT registered

**`.mn-modal__card` CAPS AT `max-width: 375px`, so at the 430 viewport the card
renders 375 wide at x=27.5 rather than 398 at x=16.** Measured both ways.

It is not a gap, for two reasons that G15 did not have: **the DS names the
override itself** — `Modal.css`'s own comment reads "Figma frame width;
caller-controllable via className/style" — so a supported seam exists, where
`.mn-select`'s hard 320px had none. And **Figma authors this app exclusively at
375**, so there is no drawn authority for what the card should be at 430;
picking 398 would be inventing a number. Left as the DS ships it, recorded so
the next reader knows it was measured rather than missed.

### The count

**27 entries, 10 closed, 17 open.** `component-gap` **0 open** — G2 was the
last, and it closed by being ruled out of the DS rather than into it.
`shape-mismatch` goes 1 open -> 2 (G20, G28). `prop-gap` unchanged at 15.
`token-gap` still 0. 17 + 10 = 27 ✓.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 | 6 | **0** |
| `prop-gap` | 17 | 2 | **15** |
| `shape-mismatch` | 3 | 1 (G18) | **2** — G20, G28 |
| `token-gap` | 1 | 1 | **0** |
| | **27** | **10** | **17** |

**DERIVED FROM THE ENTRY SET BY ENUMERATING SHAPES FIRST, NOT BY CONTINUING THE
PREVIOUS TALLY** — and this gate is the reason that instruction exists, because
§2h introduced **two new shapes at once** and a census written against the old
ones silently returns *26 entries, 9 closed, highest G27*:

- a fourth CLOSURE shape — the `\| entry \|` / `\| status \| **CLOSED** \|`
  key/value block that closes **G2**, where the G-number and the CLOSED marker
  are on DIFFERENT rows;
- a second ENTRY shape — the same key/value form declaring **G28**, whose tag
  sits on a following `\| tag \|` row instead of in a tag cell.

Both are recorded against the `## Summary` shape table above, which enumerated
three closure shapes and one entry shape and is now annotated rather than
rewritten. **A count that agrees with the previous count is not evidence; a
count that re-enumerates the shapes is.**

**THE HIGHEST NUMBER IS G28 AND 24 IS STILL A PERMANENT HOLE.** G28 follows G27
directly; the released G24 was not re-used, for the reason recorded at Gate 49.

---

## 2i. MVP Gate 51 — the receipt viewer (`1266:14285`)

Two entries opened, both found building `Finance_Receipts_View receipt`. **Both
ship WITHOUT a workaround** — nothing was faked, overridden or substituted.

### G29 is OPENED — `Button` has no error / destructive appearance

| | |
|---|---|
| **G29** | `Button` — an error (destructive) appearance |
| tag | **`prop-gap`** |
| flow | 9 |

Figma draws the viewer's second footer button, "Delete receipt" (`1045:11001`),
BORDERLESS — i.e. `variant="tertiary"` — with its label bound to
`text/error/default` and its glyph to `icon/error/default` (`get_variable_defs`
on `1044:10853`: `#eb4f52` for both). The DS ships `ButtonVariant =
'primary' | 'secondary' | 'tertiary'` (`Button.tsx:4`) and every variant maps
`--btn-text` to a primary or on-colour token; there is no error map and no
`appearance` prop.

**SHIPPED AS `tertiary`, WHICH RENDERS PRIMARY BLUE** — measured
`rgb(3, 88, 204)` at 375 and 430. The Gate 51 prompt ruled the variant ("take it
from the viewer's own second button … the DS `Button` has no destructive variant,
so do not invent one"); the colour is what this entry asks for. The same
button is reused, whole, as "Delete" in the undrawn confirmation modal.

**NOT A RULE ON `.mn-btn`.** Recolouring it from the MVP would be an
equal-specificity override on DS appearance — the Gate 13 shape.

### G30 is OPENED — no mapped surface for a dark media well

| | |
|---|---|
| **G30** | a mapped surface for the image well behind a photograph |
| tag | **`token-gap`** |
| flow | 9 |

Figma's image well (`1044:10855`, the `Content` frame around the photo) fills
`Gray/900` = `#262626` — a RAW PRIMITIVE binding, not a mapped token. No
`--mapped-surface-*` token resolves to `--brand-gray-900` in light
(enumerated in the pinned v2.3.0 `globals.css`; it appears only in dark, as
`--mapped-surface-subtle-default` and siblings), and the MVP writes no raw
brand primitive (Gate 51 ruling 10).

**SHIPPED WITH NO FILL** — the well is the card's own surface. Invisible on the
receipts as delivered, because the photograph fills the width; visible as
letterboxing either side of a narrow receipt, since the viewer uses
`object-fit: contain` (a receipt is ~0.56 against the well's 3:4, and `cover`
would crop it).

**THE QUESTION FOR THE DS:** should a media well be a theme-invariant dark
surface (Figma's evident intent), or follow the page? Either way it needs a
token the file can bind.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**29 entries, 10 closed, 19 open.** Stated as the Gate 50 tally plus these two,
and **not** re-derived by enumerating entry and closure shapes from scratch — so
by this register's own rule it is weaker evidence than the Gate 50 count. Both
new entries use the Gate 50 key/value ENTRY shape (tag on a following row), so a
census that already knows that shape finds them.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 | 6 | **0** |
| `prop-gap` | 18 | 2 | **16** — + G29 |
| `shape-mismatch` | 3 | 1 (G18) | **2** — G20, G28 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **29** | **10** | **19** |

**G28 APPLIES TO THE VIEWER UNCHANGED** and was not re-opened: header 74 against
Figma 64, footer 156 against 152 (two `size="l"` buttons with 24px glyphs render
50 tall against Figma's 48 — `l` with a 24px glyph DOES exceed 48, so G28's
"`l` tops out around 42" holds only for a 20px glyph).

**THE HIGHEST NUMBER IS G30.** 24 is still a permanent hole.

**Nothing was fixed DS-side. Nothing was staged, committed, pushed or tagged.**

---

## 2k. Status at MVP Gate 51-B (2026-09-12) — the picker, the editor, the completed viewer

Three entries opened, **none fixed**, and one number deliberately NOT opened.
No DS re-pin — **v2.3.0 throughout**, `lint:linkage` PASS with all four sources
agreeing.

**THE NEXT FREE NUMBER WAS DERIVED, NOT CARRIED.** The highest entry in this
file before this gate was **G30** (grep over every `G<n>` occurrence, max 30),
so the next is G31. **24 remains a permanent hole** — reserved at Gate 46 for
the applied-chip row, measured, found not to be a gap, and RELEASED; the
sentence explaining its absence is itself the evidence that the row was checked,
so re-using the number would delete that evidence.

### G31 is OPENED — `Sheet` and `Modal` restore focus on CALLBACK IDENTITY

| | |
|---|---|
| **G31** | an overlay's focus-restore effect keyed to CLOSING, not to `onClose` changing |
| tag | **`prop-gap`** |
| flow | 8, 9 |

**READ FROM SOURCE AT THE PINNED v2.3.0, BOTH COMPONENTS.** `Modal.tsx:98` and
`Sheet.tsx:203` both declare the open effect's dependencies as
`[isOpen, onClose]`, and both CLEANUPS end with
`previouslyFocused.current?.focus?.()` (`Modal.tsx:96`, `Sheet.tsx:201`). So the
effect tears down and re-runs whenever `onClose` changes IDENTITY — which, for
any consumer passing an inline arrow, is **every render while the overlay is
open** — and each teardown moves focus to the element that opened the overlay.

**MEASURED AT GATE 51, ON `Modal`, NOT INFERRED: the page behind the overlay
scrolled 770px after pressing Unlink and 808px after opening the delete
confirmation**, both themes, because `focus()` scrolls its target into view and
that target is a card far down the Receipts tab. Both numbers were minted into
committed baselines under a **green 319-passed run** and were caught only by a
human opening the PNGs.

**⚠️ THE `Sheet` HALF IS NO LONGER UNEXERCISED — IT WAS MEASURED AT GATE 52.**
This paragraph read "Read from source, not measured", and said the behaviour
had not surfaced "only because a sheet’s opener is usually already in view".
That was exactly right, and Gate 52 built the walk state that stops it being
true: `add-library-filled` opens the detail sheet on the **fourteenth** ledger
row — below the fold — and unlinks from it.

**MEASURED: the document scrolled to 790px behind the open sheet**, in both
themes, caught by the Gate 51-B scroll assertion rather than by a human opening
a PNG. 790 is the same order as the 770/808 measured on `Modal`, and the
mechanism is identical — the unlink re-renders `TransactionsLedger`, the inline
`onClose` changes identity, the open effect tears down, and its cleanup focuses
the ledger row under the scrim.

**SO BOTH COMPONENTS ARE NOW MEASURED, NOT ONE.** The gap is unchanged and
still DS-side; what changed is that no half of it rests on reading source any
more.

**GATE 52 CLOSED THE THREE REMAINING MVP SITES** — `closeDetail`, `closeFilter`
and `closePicker` in `TransactionsLedger`, alongside the viewer’s own from Gate
51-B. Mutation-proved: restoring any one of them to an inline arrow reproduces
the 790px scroll and turns the suite red with that exact message.

**THE MVP MITIGATES IT WITH `useCallback` AT EVERY LEVEL THE CALLBACK CROSSES**
— `ReceiptViewerHost`'s `close`, `cancelDelete`, `cancelReplace` and `back`,
each screen's `closeViewer`, and (Gate 52) `TransactionsLedger`'s `closeDetail`,
`closeFilter` and `closePicker`. Stabilising only the innermost one is not
enough, because it depends on the screen's. The harness now asserts
`window.scrollY === 0` after every prepare step, which is the tripwire — and it
is what caught the `Sheet` half above.

**ALL THREE LEDGER SITES WERE DONE TOGETHER, NOT JUST THE ONE THAT WENT RED.**
Only `closeDetail` was measured scrolling the page; the filter sheet and the
source picker take the same identity-keyed effect and would surface the same way
the day a walk state re-renders while either is open. Fixing only the measured
one would leave two live instances of a mechanism this register documents.

**THE QUESTION FOR THE DS:** should the focus-restore fire on `onClose` changing
at all? Restoring focus is a CLOSE behaviour; keying it to a callback's identity
makes correct consumer code depend on memoisation the API does not document.

#### CLOSED at MVP Gate 63 — DS v2.4.0 fixed both `Sheet` and `Modal`, adopted here at v2.4.1

| # | Status | What closed it | Verified in this repo |
|---|---|---|---|
| **G31** `Sheet` half | **CLOSED** | the open effect keyed on `[isOpen]` only; Escape reads the latest `onClose` through a ref updated in a layout effect | Read from the pinned source, `git diff v2.3.0 v2.4.1 -- src/components/Sheet/Sheet.tsx`: deps `[isOpen, onClose]` became `[isOpen]`, and `onClose()` became `onCloseRef.current()`. Measured live: with `TransactionsLedger`'s `closeDetail` put back to an inline arrow, the Gate 52 measurement that opened this half (`add-library-filled`, which scrolled 790px) now PASSES the `scrollY === 0` assertion in both themes |
| **G31** `Modal` half | **CLOSED** | the same change in `Modal.tsx` | Same diff on `Modal.tsx`. Measured live: with `ReceiptsTab`'s `closeViewer` put back to an inline arrow, `view-unlinked` and `view-delete` (the Gate 51 770px / 808px states) PASS the same assertion in both themes |

**THE PROBE, AND ITS ONE LIMIT.** Both mitigations were reverted to inline
arrows at once, `routes.spec.ts` was run on the three states in both themes
(**6 passed**), and both files were restored SHA-256-identical
(`11806174…62ade`, `2308596d…23367`). The control is Gate 52's own mutation
proof, which reddened the suite with exactly that change under v2.3.0. It was not
re-run here: `node_modules` and the DS checkout both hold v2.4.1, and producing a
v2.3.0 render again would mean touching the DS checkout, which this gate was
forbidden to do.

**THE MVP `useCallback`s STAY.** They cost nothing, and they are still correct
for any identity-sensitive consumer. Removing them is not part of closing a DS
gap.

### G32 is OPENED — `Modal` has no leading-edge header slot

| | |
|---|---|
| **G32** | a header slot at the LEADING edge, for a back control |
| tag | **`prop-gap`** |
| flow | 9 |

`Modal.tsx` renders a three-track header grid (`Modal.css:29`,
`grid-template-columns: 1fr auto 1fr`). The leading track holds
`<span className="mn-modal__header-side" aria-hidden="true" />` with **no
children and no slot** (`Modal.tsx:113`); the trailing track holds the ✕. The
only app-provided header node is `headerIconLeft`, and it renders INSIDE the
centred `mn-modal__title-group` (`Modal.tsx:115`) — `Modal.css:40` records that
placement as deliberate, so the icon and title centre as one unit.

**SO A MULTI-VIEW MODAL CANNOT PUT A BACK CONTROL WHERE A BACK CONTROL GOES.**
Measured at 375 in the shipped viewer: the leading `header-side` span sits at
**x=32** and is 0 tall; the back `IconButton` renders at **x=93.25** on the
picker view and **x=122.91** on the editor, immediately left of the centred
title. It moves with the title's width, which is the other half of the problem —
the control's position depends on how long the heading is.

**SHIPPED VISIBLY SHORT, AND DELIBERATELY NOT MOVED.** An MVP rule repositioning
`.mn-modal__title-group`'s child would be writing over DS geometry that the DS's
own comment says is intentional.

### G33 is OPENED — `Modal` bounds its card to nothing

| | |
|---|---|
| **G33** | a viewport cap on the card and a scrolling content region |
| tag | **`prop-gap`** |
| flow | 9 |

**THIS IS THE ONE THAT BLOCKED A GATE.** `.mn-modal` is
`position: fixed; inset: 0` with `padding: var(--brand-scale-400)` and
`align-items: center` (`Modal.css:1-9`); `.mn-modal__card` declares `max-width`
but **no `max-height`** (`:14-25`), and `.mn-modal__content` declares neither
`overflow` nor `min-height` (`:64-72`). A card taller than the padded box
therefore centres and hangs off BOTH ends.

**`Sheet` HAS HAD BOTH SINCE IT SHIPPED**, and its own CSS records them as an
**instructed addition Figma does not draw**: `max-height: calc(100dvh -
var(--brand-scale-1100))` on `.mn-sheet__panel` (`Sheet.css:39`), and
`flex: 0 1 auto; min-height: 0` plus a scrolling `overflow` on
`.mn-sheet__content` (`:112-120`), described there as "the sole scrolling
region". `Modal` never received the equivalent.

**IT IS PRE-EXISTING AND GATE 51-B MADE IT ACUTE — measured both ways.** At 430
the **Gate 51** linked viewer already rendered **787.33 tall in a 780 padded
box**, i.e. 3.66px off each end, before one line of Gate 51-B's content existed.
Adding the undrawn Receipt details block took it to **872.66 at 375**, putting
the card top at **y = -30.33** and the "Delete receipt" button **30px below the
viewport**. A screen whose primary action is off screen is not shippable, so
this could not be registered and left.

**THE MVP WORKS AROUND IT THROUGH THE DS'S OWN `className` SEAM**, and this is
the only place in the app that reaches inside a DS component's internals:

```css
.mvp-receipt-viewer-modal .mn-modal__card    { max-height: 100%; }
.mvp-receipt-viewer-modal .mn-modal__content { min-height: 0; overflow-y: auto; }
```

`className` lands on `.mn-modal` (`Modal.tsx:100`), and `Modal.css:21` names
`className` as the supported way a caller controls the card's size ("Figma frame
width; caller-controllable via className/style"). So this is a SCOPED,
higher-specificity rule through a documented escape hatch, supplying a value the
DS leaves UNSET — not the equal-specificity override on declared DS geometry
that Gate 13 removed on measurement. **It is still a workaround.** Measured
after: the card is exactly `[16, 16, 343, 780]` at 375 with the footer fully on
screen.

**THE QUESTION FOR THE DS:** `Modal` should mirror `Sheet` — a viewport cap on
the card and one scrolling content region, with the same bottom affordance
`Sheet.css` argues for so content never ends flush at the clip boundary.

#### ⚠ THE REMOVAL CONDITION — for the DS round AND the re-pin that follows it

**THE MVP WORKAROUND IS DELETED AT THE FIRST MVP RE-PIN AFTER A DS RELEASE
CLOSES G33.** It is a workaround with a removal condition, not a convention, and
both halves of the work need to find it without reading any CSS — so the exact
text and its three locations are written out here.

**THE DS SIDE — what closing G33 means:** `Modal.css` gains a viewport cap on
`.mn-modal__card` and a scrolling region on `.mn-modal__content`, mirroring
`Sheet.css`'s `.mn-sheet__panel` `max-height` and `.mn-sheet__content`
`min-height: 0` + `overflow`. No MVP change is needed for the DS round itself.

**THE MVP SIDE — exactly three deletions, at the re-pin:**

| # | file | what goes |
|---|---|---|
| 1 | `src/flows/finance/finance.css` | both rules below, **and** the comment block above them |
| 2 | `src/flows/finance/finance.css` | nothing else — no other selector carries the class |
| 3 | `src/flows/finance/components/ReceiptViewer.tsx` | the `className="mvp-receipt-viewer-modal"` prop on the viewer's `Modal`, and its comment block |

The two rules, verbatim, so a grep for either selector finds this entry:

```css
.mvp-receipt-viewer-modal .mn-modal__card {
  max-height: 100%;
}

.mvp-receipt-viewer-modal .mn-modal__content {
  min-height: 0;
  overflow-y: auto;
}
```

`.mvp-receipt-viewer-modal` appears in exactly **two** files — that stylesheet
and that component — so `grep -rn "mvp-receipt-viewer-modal" src/` is the whole
removal checklist.

**WHY IT MUST NOT BE LEFT IN PLACE ONCE THE DS FIXES THIS.** After the DS
release these rules would be MVP CSS sitting on top of DS geometry that now
agrees with them — invisible while the values match, and a silent mask over any
later DS change to the cap or the scroll region. That is precisely the shape
Gate 13 removed on measurement, and it is worse than the original defect because
nothing would report it.

**HOW TO VERIFY THE REMOVAL.** Delete all three, then re-run the suite: the
twelve `finance-receipts-view*` baselines are the ones that would move if the
DS's cap differs from `max-height: 100%` in any way. A clean run means the DS
fix and this workaround produce the same geometry; a diff on those twelve is the
DS's cap being measurably different, which is a finding to report rather than a
re-mint.

### NOT OPENED — the absent calendar and time grids

`DatePicker.calendarSlot` and `TimePicker.timesSlot` are app-provided
(`DatePicker.tsx:21`, `TimePicker.tsx:17`), each gated on its own presence
(`const showCalendar = open && !!calendarSlot`), and **the DS ships neither** —
there is no calendar or date-grid component among its 49 (`ls
src/components/`). The receipt editor therefore composes native `type="date"` and
`type="time"` inputs inside DS `Field`s, which `Field` supports directly
(`Field.tsx:107` forwards `type` to its `<input>`).

**NO NEW NUMBER WAS OPENED, because this register already carries it.** §2's
Gate 46 sweep records the generalised ruling in as many words — *"`Date range
picker` is not a calendar … Flow 7's 'the DS ships no calendar and none is built'
decision generalises"* — and **G6** already holds `DatePicker`'s one remaining
prop gap. Opening a fourth entry would restate a decision this file has made.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**32 entries, 10 closed, 22 open.** Stated as the Gate 51 tally plus these three,
and **not** re-derived by enumerating entry and closure shapes from scratch — so
by this register's own rule it is weaker evidence than the Gate 50 count. All
three new entries use the Gate 50 key/value ENTRY shape, so a census that knows
that shape finds them.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 | 6 | **0** |
| `prop-gap` | 21 | 2 | **19** — + G31, G32, G33 |
| `shape-mismatch` | 3 | 1 (G18) | **2** — G20, G28 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **32** | **10** | **22** |

**G28 AND G29 APPLY TO THE COMPLETED VIEWER UNCHANGED** and neither was
re-opened. G29's measurement is also the reconciliation Gate 51's report owed:
the Delete button IS `variant="tertiary"` **and** renders primary blue
`rgb(3, 88, 204)` — one finding stated two ways, not two conflicting claims.

**THE HIGHEST NUMBER IS G33.** 24 is still a permanent hole.

**Nothing was fixed DS-side. Nothing was staged, committed, pushed or tagged.**

## 2l. Status at MVP Gate 63 (2026-09-22) — DS re-pinned v2.3.0 -> v2.4.1

**G31 IS CLOSED**, both halves. See its CLOSED subsection under 2k.

**G33 IS STILL OPEN, CONFIRMED FROM THE v2.4.1 SOURCE, AND THE WORKAROUND
STAYS.** `git diff v2.3.0 v2.4.1 -- src/components/Modal/Modal.css` in the DS is
empty. `.mn-modal__card` still has no `max-height` and `.mn-modal__content`
still has no `overflow` and no `min-height`. So the removal condition has not
fired, and `.mvp-receipt-viewer-modal` is still in exactly its two files
(`finance.css`, `ReceiptViewer.tsx`).

**v2.4.1 CLOSED NONE OF THE OTHER OPEN ENTRIES.** The release's whole source
delta under `src/components/` is `Icon` (one registry entry, `photo_camera`), a
new `InlineMessage`, and the G31 change in `Modal.tsx` and `Sheet.tsx`, with
their tests. `globals.css` is unchanged, so no token moved. G6, G13, G14, G17's
prop half, G19, G20, G21, G22, G23, G28, G29, G30 and G32 are all untouched by
it, and they stay open exactly as registered.

> **CORRECTION, MVP Gate 67 (2026-09-24).** **G6 was not open when this list was
> written.** `DatePicker.label` has existed since DS **v1.3.0** (commit
> `364f8ca`). The same commit closed G3 and G4, which this list does not name but
> the counts below still treat as open. The paragraph is kept as history. See
> **2n** for the evidence and the corrected count.

**TWO ADDITIONS THAT ARE NOT GAPS.** `InlineMessage` now covers the receipt
advisory the MVP had hand-rolled since Gate 60 for want of one. It was never
registered as a gap, because Gate 60 composed it rather than stopping. And
`photo_camera` gives the retake control the glyph Gate 60 recorded as absent.
Both are adopted; neither closes a numbered entry.

### The count

**32 entries, 11 closed, 21 open.** This is the Gate 51-B tally with G31 moved
to closed. It was not re-enumerated from scratch.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 | 6 | **0** |
| `prop-gap` | 21 | 3 | **18** — G31 closed |
| `shape-mismatch` | 3 | 1 (G18) | **2** — G20, G28 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **32** | **11** | **21** |

Nothing was removed from this register.

## 2m. Status at MVP Gate 64 (2026-09-23) — two contrast findings measured under v2.4.1, and G34

**SECTION 2j WAS NEVER WRITTEN. It stays missing** — the sequence runs
2a…2i, 2k, 2l, 2m, and no entry was ever filed under 2j. Recorded here rather
than silently closed over, per the standing rule that a gap in this document's
own numbering is left exactly as it happened.

### Two Gate 61 contrast figures, RE-MEASURED — not new, not previously filed

Gate 61's `CLAUDE.md` (the receipt-viewer contrast note under "the picker, the
editor and the completed viewer") describes both of these as "the registered
contrast findings" in its closing "deliberately not in scope" line. **Neither
was ever opened as an entry in this document** — grepped for
`warning-default`, `2.34`, `4.22` and `4.33` before this gate, zero matches
outside this new section. `CLAUDE.md`'s own word "registered" was wrong; the
finding was recorded in `CLAUDE.md`'s prose and never carried into this file.
Not filed as gap entries here either, because — per Ruling A below — neither is
a component or prop shortfall a future DS release could close; both are token
CONTRAST facts about the shipped ramp, which is exactly what this register's
`token-gap` tag is for when the fix would be a new token, and neither of these
asks for one.

**RULING A — measured, not changed.** Both figures were re-derived from
`node_modules/@monarch/design-system/dist/index.css` under the pin this gate
found in force, **v2.4.1**, by resolving each `--mapped-*` token through its
`--alias-*` binding to its `--brand-*` hex, in both the `:root` and
`[data-theme=dark]` blocks, and computing WCAG 2.x contrast
`(L1 + 0.05) / (L2 + 0.05)` on linearised sRGB — the same formula and method
Gate 25's promo-band finding and Gate 26's on-colour finding both use elsewhere
in `CLAUDE.md`.

| finding | pairing | v2.4.1 chain | v2.4.1 measured | Gate 60/61 recorded |
|---|---|---|---|---|
| `--mapped-text-warning-default` on the advisory card, light | text `#ff8a47` vs surface `#ffffff` | `--mapped-text-warning-default` -> `--alias-warning-500` -> `--brand-orange-500`; `--mapped-surface-elevation-default` -> `--alias-foundations-white` | **2.3390 (2.34:1)** | 2.34:1 |
| `--mapped-text-warning-default` on the advisory card, dark | text `#cc6e39` vs surface `#262626` | `--mapped-text-warning-default` -> `--alias-warning-600` -> `--brand-orange-600`; `--mapped-surface-elevation-default` -> `--alias-surface-900` | **4.2208 (4.22:1)** | 4.22:1 |
| `--mapped-text-subtle-default` on `--mapped-surface-subtlest-default`, light | text `#6b7786` vs surface `#f9f9f9` | `--mapped-text-subtle-default` -> `--alias-neutral-600` -> `--brand-slate-600`; `--mapped-surface-subtlest-default` -> `--alias-surface-50` | **4.3285 (4.33:1)** | 4.33:1 |

**ALL THREE MATCH GATE 60/61'S FIGURES TO THE HUNDREDTH, WHICH IS THE FINDING.**
The DS moved from v2.3.0 (Gate 60/61's pin) to v2.4.1 (this gate's) across two
releases, and its own `git diff v2.3.0 v2.4.1 -- src/styles/globals.css` (see
Gate 63's re-pin note above) is empty — no token declaration moved — so an
unchanged result was the correct prediction, not a coincidence. **Both AA
misses still hold exactly as recorded**: the warning text still fails 4.5:1 in
light (2.34:1, off by more than half) and clears it only marginally in dark
(4.22:1, still short); the subtle-on-subtlest light pairing still falls short
of 4.5:1 for 14px body copy (4.33:1). Neither is filed as a numbered entry — DS
work on either is a token-RAMP decision (which orange, which grey, for which
surface) rather than a shape or prop gap this register otherwise tracks, and
both are already carried in `CLAUDE.md` with the surfaces that avoid them (the
advisory caption uses `--mapped-text-default-default` instead of the warning
token; `PromptBlock`'s pre-existing body line is the one surviving consumer of
the second pairing). Reported to the DS conversation alongside the promo-band
and net-worth-card AA items already logged there; not acted on from the MVP.

### G34 is OPENED — `Menu` has no unframed presentation

| | |
|---|---|
| **G34** | an unframed `Menu` presentation, the way `InlineMessage` ships `isFramed` |
| tag | **`prop-gap`** |
| flow | 9 |

**WHERE:** Transactions tab -> filter sheet -> "Select merchant"
(`TransactionFilterSheet.tsx`, its `'merchant'` view), which renders the DS
`Menu`/`MenuItem` pair inside the sheet's own card.

**THE PROBLEM, MEASURED BY READING THE COMPONENT'S OWN CSS.** `Menu` paints its
own surface, border, radius and shadow — a self-contained popover component —
and here it is composed INSIDE `TransactionFilterSheet`'s `Sheet` card, which
already paints its own surface, border-radius and elevation. The result is a
box drawn inside a box: two nested cards where the design wants the merchant
rows sitting directly on the sheet's own surface, exactly the way a `Sheet`'s
other facets (the `ToggleChip` rows) sit on it with no card of their own.

**THE PRECEDENT FOR THE FIX ALREADY SHIPPED, ON A DIFFERENT COMPONENT.**
`InlineMessage`, new at DS v2.4.0/2.4.1 and adopted by this app at Gate 63, was
built with exactly this shape in mind: `isFramed` is a boolean prop that
switches the component between its own bordered card (used in the receipt
viewer, which needs a visual boundary against the Modal's white card) and no
frame at all (used in the transaction detail sheet, where the card around it
already paints the framed fill and a second frame would be a card on an
identical ground — the Gate 52 finding, cited in `CLAUDE.md`'s Gate 63
section). `Menu` has no equivalent switch.

**TEKU'S DECISION, 23 Sept: the items sit directly on the sheet surface, no
inner container.** The fix belongs in the DS — an unframed `Menu` option is the
shape that already exists for `InlineMessage` — not an MVP override. An
MVP-local override here would mean fighting `Menu`'s own declared background,
border and shadow with an equal-or-higher-specificity rule that stops applying
the day the DS changes `Menu`'s internals, which is exactly the class of
workaround rule 1/rule 4 and the Gate 13 precedent exist to prevent.

**SOLUTION AGREED, FIX DEFERRED.** No MVP-local override was written. It joins
the DS backlog round after Flow 9, alongside **G21, G22 and G23** — all three
already open on this same picker (`Select`'s hard width, and the merchant
picker's own two gaps) — so one DS session can take the whole surface at once
rather than four separate small changes.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**33 entries, 11 closed, 22 open.** The Gate 63 tally (2l) plus **G34**,
opened.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 | 6 | **0** |
| `prop-gap` | 22 | 3 | **19** — +G34 |
| `shape-mismatch` | 3 | 1 (G18) | **2** — G20, G28 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **33** | **11** | **22** |

Nothing was removed from this register.

## 2n. Status at MVP Gate 67 (2026-09-24)

The MVP moved from DS **v2.4.1** to **v2.5.0** (`72f3f2d71cd26c31d9d806ca24f9c89e33267729`)
at this gate. Everything below comes from the DS repository's own history, read
from the checkout at that tag, not from a changelog.

### Three closures that happened at v1.3.0 and were never recorded — G3, G4, G6

One DS commit, `364f8ca` ("Gate 2"), closed all three. It is the first commit
tagged `v1.3.0`; `git tag --contains 364f8ca` returns `v1.3.0` first.

| | component | closed by | evidence, `git show <tag>:src/components/<file>` |
|---|---|---|---|
| **G3** | `CardBalance` | `iconColor?: IconObjectColor`, default `'slate'` | `Card/CardBalance.tsx`: absent at `v1.2.0`, present at `v1.3.0` (`:10`, `:27`, `:41`) |
| **G4** | `SummaryItem` | `iconColor?: IconObjectColor`, default `'slate'` | `Item/SummaryItem.tsx`: absent at `v1.2.0`, present at `v1.3.0` (`:11`, `:26`, `:36`) |
| **G6** | `DatePicker` | `label?: string`, which it documents as mirroring `Field`'s `label` | `DatePicker/DatePicker.tsx`: absent at `v1.2.0`, present at `v1.3.0` (`:11`) |

**THE REGISTER OVERSTATED THE OPEN COUNT FOR THIRTEEN GATES.** §3's sequencing
row said G4 and G6 blocked Flow 10. §2l's paragraph listed G6 as open. Every
tally from 2a to 2m counted all three as open `prop-gap`s. Correction notes now
sit beside both passages, which are otherwise unchanged.

### G29 — CLOSED on the DS side at v2.5.0; MVP adoption deferred to Gate 69

`Button` gained `tone?: 'default' | 'error'`. It applies only to
`variant="tertiary"`, as `mn-btn--error`. **The MVP has not adopted it.** "Delete
receipt" still ships as a primary-blue `tertiary`. Whether red delete buttons
ship while the dark-theme error colours fail contrast is an open decision for
Teku. It is needed at Gate 69, where "Delete receipt" and "Delete budget" change
together.

Gate 66 measured the error tone's contrast:

| | Light | Dark |
|---|---|---|
| Label, rest | 5.35 | 4.16 |
| Icon | 3.64 | 2.83 |
| Label on hover wash | 4.68 | 3.08 |
| Label on pressed wash | 4.05 | 2.22 |

Measured at DS Gate 66 and carried here; the MVP did not re-measure these.

### G35–G38 — opened by the Flow 10 scope, closed at v2.5.0

All four are `prop-gap`s, and all four closed in the same commit, `72f3f2d`.

| | component | demand | closed by |
|---|---|---|---|
| **G35** | `CardMonthlyBudget` | a title other than the hard-coded "Monthly Budget" | `title?: string`, defaulting to `'Monthly Budget'` |
| **G36** | `CardMonthlyBudget` | fill the content column | `sizing?: 'fixed' \| 'fill'`, via `.mn-card-monthly-budget--fill { width: auto; max-width: none; flex: 1 1 0 }` |
| **G37** | `ChartLegendItem` | an expanded disclosure state | `expanded`, `onExpandedChange` and `controlsId` |
| **G38** | `CardMonthlyBudget` | two cards must not share an accessible name for "Details" | `aria-label="Details for {title}"` |

**G37 RULING: THE EXPANDED CHEVRON KEEPS THE COLLAPSED GREY TOKEN.** Figma's
expanded glyph carries raw black with no bound variable. So the chevron stays on
the trailing group's `--mapped-icon-subtle-default`. Only the title, subtitle and
amount move to `--mapped-text-interactive-default`, which is a bound Figma
variable (DS `ChartLegendItem.css`).

**ADOPTION.** The MVP adopted G35, G36 and G38 at this gate on the Budget tab.
G37 has no consumer until Gate 68's drilldown.

### Not a gap

`CardMonthlyBudget` does not pass `iconColor` to its two `SummaryItem`s, so both
badges render slate. **Figma's badges on `1266:14334` are grey too**
(`slate/400`), so nothing is missing. G4's prop exists for a caller that wants
another tint, and this card does not.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**37 entries, 19 closed, 18 open.** The Gate 64 tally (2m) changes in three ways:

- four entries opened: G35, G36, G37 and G38 (33 + 4 = **37**);
- eight moved to closed: G3, G4 and G6 (the v1.3.0 correction), G29, and
  G35–G38 (11 + 3 + 1 + 4 = **19**);
- so 37 − 19 = **18** remain open.

Every change is to the `prop-gap` row: 22 + 4 = 26 total, 3 + 8 = 11 closed,
26 − 11 = **15** open.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 | 6 | **0** |
| `prop-gap` | 26 | 11 | **15** — G5, G7, G8, G11, G12, G13, G14, G17, G19, G21, G22, G23, G32, G33, G34 |
| `shape-mismatch` | 3 | 1 (G18) | **2** — G20, G28 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **37** | **19** | **18** |

Check: 26 + 6 + 3 + 2 = 37 total; 11 + 6 + 1 + 1 = 19 closed; 15 + 0 + 2 + 1 =
18 open. The fifteen open `prop-gap`s are named above so the next gate can check
them one by one. They are the 2m list of nineteen, less G3, G4, G6 and G29.

**THE HIGHEST NUMBER IS G38.** 24 is still a permanent hole.

Nothing was removed from this register.

## 2o. Status at MVP Gate 69 (2026-09-25)

The MVP moved from DS **v2.5.0** to **v2.5.1** (`21259e45124ba5009df30e4c5a1b0643463c602e`)
at this gate and built the Flow 10 budget drilldown (Figma `1266:14337`). Four
entries are added. Nothing is removed and no earlier section is edited.

### G39 — opened and closed: amount text overflowed its slot at Gate 67

`shape-mismatch` — the nearest tag. There was no missing prop; the DS geometry
did not fit two-decimal figures.

At Gate 67, under v2.5.0, `ProgressRing`'s centre amount crossed the stroke at
every width. `CardMonthlyBudget`'s two summary amounts wrapped to two lines at
375, which made the card 212 tall rather than 208. The cause was the MVP's
two-decimal figures ("RM 4,140.33") in a layout sized for Figma's "RM 700".

**Closed by DS v2.5.1, with no API change.** The ring amount rests at Figma's
size (medium h6, large h5) and steps down one style by string length. The card
goes compact below 359px of card width.

Measured at the MVP re-pin: the re-pin-only suite moved exactly the four
`finance-budget-{375,430}-{light,dark}` baselines and nothing else
(**532 passed / 4 failed**). All four diffs show the ring amounts inside the
stroke and both summary amounts on one line at 375. No MVP call site changed.

### G40 — open: `CardSmartInsights.titleColor` takes a colour inline

`prop-gap`. DS `Card/CardSmartInsights.tsx:27` applies `titleColor` as
`style={{ color }}`, fed by MVP `src/flows/homepage/HomepageFiat.tsx:111`, which
composes `var(--${insight.titleToken})` at runtime.

An inline style is invisible to a CSSOM rule census, and the token name in
`src/data/insights.ts` has no leading `--`, so it is invisible to a usage grep
too. That is Gate 26's blind spot.

**The DS fix is an enumerated tone prop**, so the binding lives in DS CSS where
the audit can see it. **It is a breaking change**, so the MVP updates
`HomepageFiat.tsx` at that re-pin. Deferred to the DS round.

### G41 — open: `icon_spend` is absent from the `Icon` registry

`component-gap`, the same shape as G16 and G25–G27.

`1266:14337`'s info card draws four row glyphs: `icon_budget`, `icon_duration`,
`icon_wallet` and `icon_Spend`. The first three are in the v2.5.1 registry. The
local MCP serves `icon_budget`'s asset with a path matching the DS
`Assets/icons-custom/icon_budget.svg` path for path.

`icon_Spend` has no registry key. Its Figma path (`M16.948 9.95L14.998 8V14.587…`)
matches neither of the two nearby names, `icon_track_spending` and
`icon_spending_alert`. So it is a missing drawing, not a misnamed one.

**Disposition, the G16 one.** The Spent row draws its `IconObject` badge with
the glyph slot EMPTY. It does not borrow a near-miss glyph. The DS fix is one
asset plus one registry line.

### G42 — open: a ONE-segment `DonutChart` paints a solid disc, not a ring

`shape-mismatch`, the nearest tag. It is a rendering defect in the component's
own single-segment path, not a missing prop.

A 360° wedge cannot be drawn as an arc, so `DonutChart.tsx:176-184` draws one
segment as a `<circle fill="none" stroke="currentColor" strokeWidth={…}>`. But
`DonutChart.css` declares `.mn-donut__segment { fill: currentColor }`. A CSS
rule outranks an SVG presentation attribute, so the circle is FILLED as well as
stroked, and the hole disappears.

Measured in the MVP on `/finance/budget/budget-entertainment`, which has one
category and so one segment:

| | |
|---|---|
| `fill` attribute | `none` |
| computed `fill` | `rgb(54, 139, 255)` |
| computed `stroke` | the same |
| `r` / `stroke-width` | `41.2` / `17.6` |

**A consequence worth fixing with it: the centre label now sits on the blue
fill,** in `--mapped-text-default-default`, which the DS never designed for.

**NOT WORKED AROUND (rule 3).** The four `finance-budget-budget-entertainment-*`
baselines record the solid disc. **They are a TRIPWIRE, not an endorsement.**
When the DS fixes this — for example a `.mn-donut__segment--ring { fill: none }`
modifier, or `style={{ fill: 'none' }}` on the circle — exactly those four move
and nothing else should. Multi-segment donuts are unaffected, because a `<path>`
is meant to be filled; Monthly renders correctly.

### Not gaps — recorded so nobody re-opens them

- **`DonutChart` with zero segments renders.** It filters `value > 0`, so an
  empty list gives an empty `<svg>` plus the centre, with no divide-by-zero. That
  was read from source; the seed cannot reach it.
- **The donut's size is the consumer's**, by the DS's own design. The MVP sets it
  at 200px with a `token-exempt` marker, because no ramp step backs 200.
- **The segment and the badge share one token.** `.mn-donut__segment--<hue>` and
  `.mn-icon-object--<hue>` both resolve to `--brand-<hue>-400`. Figma's flattened
  donut paints its wedges `<Hue>/500` and its badges `<Hue>/400`, and the DS
  chose the badge step for both.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**41 entries, 20 closed, 21 open.** The Gate 67 tally (2n) changes as follows:

- four entries opened: G39, G40, G41 and G42 (37 + 4 = **41**);
- one moved to closed: G39 (19 + 1 = **20**);
- so 41 − 20 = **21** remain open.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 6 + 1 = 7 | 6 | **1** — G41 |
| `prop-gap` | 26 + 1 = 27 | 11 | **16** — the 2n fifteen, plus G40 |
| `shape-mismatch` | 3 + 2 = 5 | 1 + 1 = 2 (G18, G39) | **3** — G20, G28, G42 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **41** | **20** | **21** |

Check: 7 + 27 + 5 + 2 = 41 total; 6 + 11 + 2 + 1 = 20 closed; 1 + 16 + 3 + 1 =
21 open.

**The highest number is G42.** 24 is still a permanent hole. That G1–G38 exist
with 24 absent was re-derived from this file with
`grep -oE "\bG[0-9]{1,2}\b" | sort -u -V` before adding.

Nothing was removed from this register.

## 2p. Status at MVP Gate 71 (2026-09-25) — DS re-pinned v2.5.1 -> v2.6.0; Create, Edit and Delete a budget

Additions only. The entries above are left as written; this section records what
changed about them.

### G41 — CLOSED at DS v2.6.0, adopted at MVP Gate 71

`icon_spend` is in the v2.6.0 registry (`icons.ts`, from the DS Figma file's
`icon_Spend`, `235:679`). `BudgetDetailScreen.tsx`'s Spent row now passes
`icon: 'icon_spend'`, and the empty-slot disposition is gone. Measured in the
browser: the Spent badge draws **2 paths**, where it drew none. It moved the
eight `finance-budget-budget-*` baselines together with G42.

### G42 — CLOSED at DS v2.6.0; the tripwire fired as predicted

v2.6.0 adds `.mn-donut__segment--ring { fill: none }`, declared after the base
rule, and puts the modifier on the single-segment circle. The four
`finance-budget-budget-entertainment-*` baselines moved as the entry predicted.
**The four Monthly baselines moved too**, and that was predicted separately:
v2.6.0 also moved every wedge from `<Hue>/400` to `<Hue>/500` (Figma's wedge
step, ruled at DS Gate 70; badges stay `/400`). Nothing else moved: the re-pin
alone ran **556 passed / 8 failed**, exactly those eight.

Measured on `/finance/budget/budget-entertainment`, both themes, 375 at DPR 2:

| | |
|---|---|
| circle class | `mn-donut__segment mn-donut__segment--ring mn-donut__segment--blue` |
| `fill` attribute / computed | `none` / **`none`** |
| computed `stroke` | `rgb(4, 110, 255)` = `--brand-blue-500` (blue-400 is `rgb(54, 139, 255)`) |
| `elementFromPoint`, centre + 45px (inside the hole) | `svg.mn-donut__svg`, **not the circle** |

The Gate 69 note under "Not gaps" that the segment and the badge share one token
is **no longer true**: they are one ramp step apart by the DS's ruling.

### G29 — ADOPTED by the MVP at Gate 71 (Teku's ruling 1A)

`tone="error"` now renders on "Delete receipt", on the receipt delete
confirmation's Delete, on the Edit Budget modal's "Delete budget" and on the
budget delete confirmation's Delete. **It takes effect on `variant="tertiary"`
only** (`Button.tsx:40`), so every red delete is borderless red text with a red
bin, and the confirmations pair it with an outlined `secondary` Cancel. There is
no filled or outlined red. The swap confirmation's Replace keeps the default tone.

The dark-theme contrast shortfall measured at DS Gate 66 (label 4.16, icon 2.83)
is **accepted and deferred to the DS round**, as ruled. It was not worked around.
The adoption moved 16 baselines: `finance-receipts-view`, `-view-unlinked`,
`-view-delete` and `-view-unread`, at both widths in both themes.

### G33 — NOT SPREAD. The budget modals fit without it.

Measured at 375×812, 430×932 and 430×812, both themes, with the category menu
closed and open:

| modal | card height | top at 375×812 | fits? |
|---|---|---|---|
| Create A Budget | **544** | 134 | yes |
| Edit Budget | **604** | 104 | yes |

So the `.mvp-receipt-viewer-modal` workaround stays in its two files and was not
copied to a third. G28 applies unchanged: the header is 74 against Figma's 64,
and the Create footer is 140 against Figma's 152.

### G22 and G23 — re-measured on the category picker, both still open

- **G22.** The category `Menu` is genuinely multi-select: two options carry
  `aria-selected="true"` at once. `aria-multiselectable` is **null**. Unchanged.
- **G23.** On Edit, `budget-monthly`'s seven categories join to a 92-character
  value. The input measures `scrollWidth` **700** against `clientWidth` **255**
  at 375, and **700** against **287** at 430. `text-overflow` is `clip`, so the
  value is cut mid-glyph. **This is the first place G23 reaches BOTH
  viewports**; Gate 46 could only reach it at 375 with two long names. It shows
  in the four `finance-budget-budget-monthly-edit-*` baselines.
- **G21 does not apply.** The category Select genuinely drops down
  (`aria-expanded="true"` while open), so its expansion semantics are true.
- **G34 does not apply.** A dropdown popover is correctly framed. G34 concerns a
  `Menu` placed inline on a sheet's own surface.

### G43 — OPENED: a `Select` dropdown inside a `Modal` is clipped by the card

| | |
|---|---|
| **G43** | a `Select` whose menu can escape an `overflow: clip` ancestor (a portal or a positioning option), or a `Modal` card that does not clip overflowing popovers |
| tag | **`prop-gap`** |
| flow | 10 |

`.mn-select__menu` is `position: absolute` inside `.mn-select`
(`Select.css:163-168`); the DS renders it in place, with no portal.
`.mn-modal__card` declares `overflow: clip` (`Modal.css`). So a menu that runs
past the card's bottom edge is cut off.

On the empty Create A Budget form, with the category menu open, measured at
both widths: the menu's bottom is at **684** and the card's bottom at **678**.
That is **6px** clipped, which takes the menu's bottom padding and edge. The
Edit form is shorter above the picker, so its menu ends 56px inside the card.

**Not worked around (rule 3).** The available fixes all target DS internals: an
`overflow: visible` on the card, or padding added to the form to push the card
taller. The `finance-budget-create-category-*` baselines record the clip and
are the tripwire for the DS fix.

### Not gaps — recorded so nobody re-opens them

- **The native date inputs' calendar glyph draws dark on dark in the dark
  theme.** Chromium draws `::-webkit-calendar-picker-indicator` from the
  document's `color-scheme`, which nothing in either repo sets. This affects the
  receipt editor since Gate 51-B and the budget form now. It is a question for
  the app's root styles, not a DS component gap. It is reported for Teku with
  no answer attached.
- **A `1fr` grid track cannot shrink below a native date input's intrinsic
  width.** The two date fields use `repeat(2, minmax(0, 1fr))`. With `1fr`,
  Date (To) ran ~40px past the card at 375. That was an MVP layout bug, fixed
  in the MVP. It was not a DS gap.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**42 entries, 22 closed, 20 open.** Against 2o:

- one opened: G43 (41 + 1 = **42**);
- two moved to closed: G41 and G42 (20 + 2 = **22**);
- so 42 − 22 = **20** remain open.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 7 | 6 + 1 = 7 | **0** |
| `prop-gap` | 27 + 1 = 28 | 11 | **17** — the 2o sixteen, plus G43 |
| `shape-mismatch` | 5 | 2 + 1 = 3 (G18, G39, G42) | **2** — G20, G28 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **42** | **22** | **20** |

Check: 7 + 28 + 5 + 2 = 42 total; 7 + 11 + 3 + 1 = 22 closed; 0 + 17 + 2 + 1 =
20 open. **G29 was already counted closed at 2n**; its MVP adoption does not
change the tally.

**The highest number is G43.** 24 is still a permanent hole.

Nothing was removed from this register.

## 2q. Status at MVP Gate 72 (2026-09-28) — Flow 10 closed; G44

Additions only. The DS pin is unchanged at **v2.6.0**. Gate 72 wrote Flow 10's
completion record (`FLOW-10-COMPLETION.md`) and changed no code. One entry is
added.

### G44 — OPENED: a focused `Field` hides its invalid state

| | |
|---|---|
| **G44** | a `Field` that is both focused and invalid shows its error state, not only its focus state |
| tag | **`shape-mismatch`** — the nearest tag; see below |
| flow | 10 (found there; it reaches every `Field`) |

**WHERE:** DS `src/components/Field/Field.css`. The focus rule at `:119`,
`.mn-field:not(.mn-field--disabled):focus-within`, sets `border-color:
var(--mapped-border-primary-default)`. The invalid rule at `:136`,
`.mn-field--invalid`, sets `border-color: var(--mapped-border-error-default)`.
The focus selector is specificity (0,3,0) — a class, a `:not()` of a class and a
pseudo-class — against the invalid selector's (0,1,0), so the focus border wins
whenever both match, whatever the source order. The outer glow ring at `:124`
(`::after`) is the focus rule's too.

**WHAT:** a field that is both focused and invalid paints the blue focus border
and no error border. In the MVP it shows after a Save attempt on the empty
Create A Budget form: the attempt focuses the first invalid field, so Name reads
blue while the other four read red. The four `finance-budget-create-attempt-*`
baselines record it (Gate 71-B). It happens wherever a focused `Field` is
invalid, the receipt editor included.

**ACCESSIBILITY: unaffected.** `aria-invalid` is set on all five fields, so a
screen reader announces the invalid state; only the visual state is hidden.

**WHY `shape-mismatch` AND NOT `prop-gap`.** No prop is missing: `isInvalid`
exists and is passed. The defect is in the component's own rules, a rendering
state it resolves wrongly, which is the shape of G42 (also a CSS rule
outranking what the component meant, also filed `shape-mismatch` as the nearest
tag). It is not a `token-gap` — both tokens exist and are correct — and not a
`component-gap`.

**DECISION (Claude, delegated by Teku, 28 Sept 2026): fix deferred to the DS round.**
Target: a focused, invalid `Field` shows the error border **and** keeps the
outer focus ring, so both focus and error stay visible — the Material and
Carbon practice. The ring's colour in that state is a Figma variant for Teku to
draw at that round. **Never overridden from the app** (rule 3): the
`create-attempt` baselines are the tripwire, and a DS fix moves exactly those
four.

### Two notes on 2p, added here because 2p is left as written

- **2p's "Not gaps" note on the dark date glyph is RESOLVED.** Gate 71-B
  declared `color-scheme` on `<html>`, keyed to `data-theme`, so native date and
  time picker glyphs now draw for the active theme. It was never a gap and
  still is not one.
- **2p's heading date should read 2026-09-28, not 2026-09-25.** 2026-09-28 is
  the commit date of `8491c47` (`mvp-gate71`), by `git log`.

### The count — INCREMENTAL, NOT RE-ENUMERATED

**43 entries, 22 closed, 21 open.** Against 2p:

- one opened: G44 (42 + 1 = **43**);
- none moved to closed (22 + 0 = **22**);
- so 43 − 22 = **21** remain open.

| tag | total | closed | **open** |
|---|---|---|---|
| `component-gap` | 7 | 7 | **0** |
| `prop-gap` | 28 | 11 | **17** — unchanged from 2p |
| `shape-mismatch` | 5 + 1 = 6 | 3 (G18, G39, G42) | **3** — G20, G28, G44 |
| `token-gap` | 2 | 1 | **1** — G30 |
| | **43** | **22** | **21** |

Check: 7 + 28 + 6 + 2 = 43 total; 7 + 11 + 3 + 1 = 22 closed; 0 + 17 + 3 + 1 =
21 open.

**The highest number is G44.** 24 is still a permanent hole.

Nothing was removed from this register.

## 2r. Status at MVP Gate 74-B (2026-09-29) — the v2.6.0 → v2.8.0 re-pin, both pickers rebuilt, UI-1 closed

The DS pin moved **v2.6.0** (`64873993…`) → **v2.8.0** (`b5b7b297…`, annotated
tag object `d74a26de…`). Three entries are opened and seven are closed.

**v2.7.0 IS SKIPPED IN THE WRITTEN RECORD, AND THAT IS A RULING, NOT AN
OVERSIGHT** (Teku, Decision 1 = A, 29 Sept 2026). **The MVP never shipped
against v2.7.0 in any commit** — Gate 74 stopped before committing and its
documents were parked — so this section covers what v2.7.0 and v2.8.0 close as
ONE step. The parked Gate 74 documents survive as the evidence for the v2.7.0
half, at `D:\Claude\_handoffs\gate74-parked\` (`CLAUDE.md` 762,375 bytes,
`MONARCH-MVP-DS-GAP-REGISTER.md` 159,099 bytes). Nothing from them was copied
into this repo.

### Opened and closed in the same step — G45, G46, G47

All three were found by the Flow 11 scope and fixed in v2.7.0, so the MVP never
ran against a version that lacked them. They are recorded rather than omitted,
because a gap that was found and fixed is still history this register exists to
hold. Their DISCOVERY is carried from the parked record; their FIX was
re-verified here against the pinned v2.8.0 source.

| | component | gap | tag | closed | verified here by |
|---|---|---|---|---|---|
| **G45** | `InlineMessage` | no `ai` tone — Figma's `appearance=ai` gradient variant had no expression | `prop-gap` | v2.7.0 | `InlineMessageTone` reads `'neutral' \| 'warning' \| 'ai'`, and `.mn-inline-message--ai` paints the Blue/400 → Blue/500 → Violet/500 gradient |
| **G46** | `Icon` | no `golf_course` glyph | `component-gap` | v2.7.0 | the key is present in `icons.ts`, backed by a custom asset |
| **G47** | `IconObject` | a square at `xs`/`s`/`m` took the 8px radius and read as a circle at 16px | `shape-mismatch` | v2.7.0 | `.mn-icon-object--square.mn-icon-object--{xs,s,m}` takes `--brand-scale-100` |

**NONE OF THE THREE HAS AN MVP CONSUMER, MEASURED.** Every `IconObject` in
`src/` is `shape="circle"` and no DS component renders a square one (the
default is `circle`); the MVP's only `InlineMessage` tone is `warning`; and
`golf_course` is referenced nowhere. So all three are inert here, which is why
they moved no baseline.

### Closed — G5, G19, G43 at v2.7.0, and G7 retroactively

| | closed by | verified here by |
|---|---|---|
| **G5** | `CardDataDisplay` gained `orientation` and `sizing` | both props present, with behaviour-preserving defaults (`'vertical'`, `'fixed'`) |
| **G19** | `SelectTransfer` / `SelectWalletAccount` gained `sizing` | `sizing?: 'fixed' \| 'fill'` on both, with the `--fill` modifier |
| **G43** | `.mn-select__menu` is `position: fixed` against its trigger, so an ancestor's `overflow: clip` no longer cuts it off | the rule itself, and the four `--mn-select-menu-*` custom properties `Select.tsx` writes |
| **G7** | recorded closed at **v1.3.0** (`364f8ca`) | **CARRIED, NOT RE-DERIVED HERE** — the fourth of the unrecorded class after G3, G4 and G6 |

**G43's FIX IS NOT THE PORTAL THE REVIEW THREAD RULED.** The menu stays a DOM
child of `.mn-select`, so outside-click checks, Tab order and the `Modal` focus
trap are unchanged. Its known limit is that a `transform`, `filter` or
`contain` ancestor becomes the containing block — the same set Gate D banned
from fixed chrome.

**AND G43 NO LONGER HAS AN MVP CONSUMER AT ALL.** It was fixed for the budget
form's category dropdown, and this gate replaced that dropdown with a view.
There is now **no open `Select` menu anywhere in `src/`**: both pickers pin
`isOpen={false}` and intercept `onOpenChange`. The closure stands; its adopter
does not.

### UI-1 — CLOSED, and it is not a G entry

UI-1 is a deferred ITEM rather than a registered gap, so closing it moves no
tally. It read: the merchant picker's option rows sat inside a `Menu` panel
carrying its own background, radius and shadow, inset 16px, with the selected
row's tint stopping short of the panel edges — a panel inside a panel.

**THE FIX IS `OptionList`, AND IT REPLACES `Menu` IN THAT POSITION RATHER THAN
WRAPPING IT.** `OptionList` declares no background, no radius, no padding and
no shadow, so its rows sit directly on the sheet surface; with
`Sheet contentPadding="none"` — also new in v2.8.0 — they run the panel's whole
width and a selected row's tint reaches both edges. The MVP's
`.mvp-txn-filter__merchants` wrapper and its `--menu-width: 100%` override are
deleted with it, as is the hand-rolled `.mvp-txn-filter__back` button and its
reset rule.

**WHAT THE MERCHANT PICKER LOOKS LIKE NOW.** A sheet whose header is the DS
`OverlayHeader`: a back control flush left, the centred title "Select
merchant", no ✕ (Figma draws none), and neutral `#363c43` header icons rather
than the blue the retired tertiary `IconButton` close resolved to. Below it,
twenty-one flat full-bleed rows — "All merchants" first, as the cleared state's
own row, then the twenty ledger payees — each a `MenuItem type="checkbox"` at
48px, with no container of any kind between them and the sheet.

### G22 — SUPERSEDED on both MVP surfaces; the entry stays OPEN against `Menu`

G22 is that `Menu` emits `role="listbox"` with no `aria-multiselectable`, so a
genuinely multi-select picker announces single-select semantics.

**`Menu` IS UNCHANGED IN v2.8.0 — verified, zero `aria-multiselectable` in
`Menu.tsx` — so the gap is NOT closed.** What changed is that neither MVP
picker reaches it any more. Measured live on the rebuilt merchant picker:

```
<div role="listbox" class="mn-option-list" aria-multiselectable="true" aria-label="Select merchant">
```

So the DEFECT is gone from this app while the ENTRY remains open against the
component. **Do not mark G22 closed on the strength of the MVP no longer
reaching it.**

### Still open, and re-verified against v2.8.0 rather than assumed

| | why it is still open, measured |
|---|---|
| **G21** | `Select` still renders `aria-expanded` unconditionally and exposes no role or aria passthrough. **It now applies to BOTH pickers**: the category trigger joined the merchant trigger in navigating rather than expanding, so two controls now permanently announce a collapsed popup that does not exist |
| **G23** | `.mn-select__input` still declares no `text-overflow`, so the computed value is `clip` |
| **G33** | `.mn-modal__card` still declares no `max-height` and `.mn-modal__content` neither `overflow` nor `min-height`. **The removal condition on `.mvp-receipt-viewer-modal` is therefore UNMET and that workaround stays**, with its removal note intact |
| **G13** | `.mn-sheet__panel` still declares no `max-width` |
| **G14** | no background scroll lock in `Blanket`, `Sheet` or `Modal` |
| **G44** | `Field`'s focus rule still outranks its invalid rule on specificity |

### The count — INCREMENTAL, NOT RE-ENUMERATED

**46 entries, 29 closed, 17 open.** Derived from 2q's **43 entries, 22 closed,
21 open**, not carried from anywhere:

- three opened: G45, G46, G47 — so 43 + 3 = **46**;
- seven moved to closed: G5, G19, G43, G45, G46, G47 and G7 — so 22 + 7 = **29**;
- therefore 46 − 29 = **17** remain open.

**THE PER-TAG COLUMN IS DELIBERATELY NOT RESTATED HERE.** Three of the seven
newly-closed entries (G5, G19, G43) and one carried one (G7) would each need
their tag re-derived from their own entries to place them in a tag row, and
this gate did not re-derive them. Quoting a per-tag table built on four
unverified placements would be exactly the kind of figure this register keeps
getting bitten by. The entry, closed and open totals above ARE derived, and the
tag table in 2q remains the last one that was.

**The highest number is G47.** 24 is still a permanent hole.

Nothing was removed from this register.

---

## 2s. Status at MVP Gate 75 (2026-09-30) — the Flow 11 money model; no DS change

**NO DS RE-PIN AND NO DS EDIT.** v2.8.0 throughout, `lint:linkage` PASS with all
four sources agreeing. This gate built a data model, so it opened no component
gap and closed none: **the tally is unchanged at 46 entries, 29 closed, 17
open, and the highest number is still G47.** 24 remains a permanent hole.

**NO MVP-LOCAL OVERRIDE WAS ADDED FOR ANY OPEN ENTRY.** G13, G14, G21, G22, G23,
G33, G34, G40, G44 and the rest stand exactly as 2r left them, and G33's
`.mvp-receipt-viewer-modal` workaround is untouched with its removal note
intact — `.mn-modal__card` still declares no `max-height` under v2.8.0.

### `MODEL-1` — OPENED: a budget has no account scope

**IT HAS NO `G` NUMBER ON PURPOSE, AND THAT IS A CLASSIFICATION RATHER THAN AN
OMISSION.** A `G` entry states a gap in a DS component and is closed by a DS
release; this is entirely MVP logic in `src/data/derive.ts`, and no DS release
can ever touch it. Giving it a number would put an entry in the tally that
cannot move, and would misreport the DS's own open count forever. It follows the
precedent 2r set for `UI-1` — "a deferred ITEM rather than a registered gap, so
closing it moves no tally" — under a prefix of its own because it is a
data-model question and not a UI defect. **Teku may rename it; the naming is
Claude's and is flagged as such.**

**THE FINDING.** `countsToward` tests kind, sign, category and date. It does
**not** test `accountId`, and `Budget` carries no account scope to test against —
so a budget is implicitly EVERY account the user holds.

**MEASURED, NOT PRESUMED.** `budget-monthly`'s counted rows before this gate's
own change spanned **three** accounts:

| account | rows | spent |
|---|---|---|
| `main` | 12 | 2,433.51 |
| `marg` — a CRYPTO WALLET | 2 | 750.84 |
| `joint` | 2 | 175.32 |

**THE WALLET HALF CLOSED ITSELF AT THIS GATE, BY COINCIDENCE AND NOT BY DESIGN.**
Both `marg` rows are the two `Crypto Transfer` rows the kind exclusion removes,
so after Gate 75 no crypto-wallet row counts toward any budget. **That is luck,
not a fix**: a crypto-wallet row with `kind: 'payment'` would count today, and
nothing prevents one.

**THE RESIDUAL IS `joint`: 2 rows, RM 175.32 of `budget-monthly`'s RM 2,608.83.**
`txn-lotus-0905` (−96.14, groceries) and `txn-giant-0902` (−79.18, groceries),
both spent from the Joint Account and both counted toward a budget that never
said it covered it.

**IT IS A DESIGN QUESTION, NOT A DEFECT, WHICH IS WHY IT IS RECORDED AND NOT
FIXED.** A "Monthly Budget" with no stated scope arguably SHOULD count everything
the household spends, and on that reading the current behaviour is correct. What
is missing is the ability to say otherwise: a user cannot budget one account.
Resolving it means a scope field on `Budget`, its control in the create and edit
forms, and a ruling on what an existing scope-less budget means — none of which
is Gate 75's. **Independent of `kind`; out of scope here** (Teku, 30 Sept 2026).

### The merchant picker's absent footer — a RULED EXCEPTION, recorded so it survives a retro-fit

**THIS WAS IN `CLAUDE.md` AND NOT IN THIS REGISTER, AND 2r's ONLY MENTION OF IT
WAS A DESCRIPTIVE CLAUSE** — "'All merchants' first, as the cleared state's own
row" — which records the row without recording why the footer is absent. A
retro-fit session reading 2r would find a multi-select picker missing the
pattern's commit footer and "correct" it. It is written here as a permanent
exception.

**THE PATTERN.** A dropdown inside a `Modal` or `Sheet` becomes a dedicated
selection view, and a MULTI-SELECT picker confirms through a footer reading a
verb plus a count, disabled at zero. The category picker in `BudgetFormModal`
follows it exactly: "Add N Categories", disabled at zero.

**THE MERCHANT PICKER IS MULTI-SELECT AND HAS NO FOOTER. IT COMMITS ON TAP, with
the back control as its only return, and that is correct.** Three reasons, and
the first is the one that cannot be designed around:

1. **ITS ZERO STATE IS NOT A STATE — IT IS A ROW.** `TransactionFilter.payees` is
   `string[] | null`, where `null` means the facet is ABSENT and `[]` is
   **unreachable by design**: `toggleIn` collapses an emptied list back to
   `null`. So "nothing selected" renders as the always-present "All merchants"
   row, which is the facet's default and the state a user most often wants to
   commit. A footer disabled at zero would disable the control in exactly that
   state.
2. **THERE IS NO HONEST COUNT TO PRINT FOR IT.** "Apply 0 Merchants" is wrong and
   "Apply 1 Merchant" for a clear action is wronger.
3. **THE SHEET ALREADY HAS ONE PRIMARY ACTION** — `Apply Filter · N results`. A
   second commit control inside the picker would let a user commit from a screen
   that is not showing them what they are committing, which is the argument that
   has governed this sheet since Gate 43.

**THE CATEGORY PICKER'S FOOTER IS NOT INCONSISTENT WITH THIS.** Zero categories
is a genuinely invalid budget — `budgetDraftErrors` requires at least one — so
there the disabled state is honest, and the destination is a form field rather
than a live result, which is why its verb is "Add" and not "Apply".

**IF THE FOOTER IS EVER WANTED THERE, THE "All merchants" ROW MUST GO FIRST** and
the cleared state needs some other expression. That is a change to what the facet
means, not a change of control, and it is Teku's.

### Nothing was removed from this register.

## 2t. Status at MVP Gate 77 (2026-10-01) — contributions become ledger rows; no DS change

**NO DS RE-PIN AND NO DS FILE WAS READ OUTSIDE `node_modules`.** v2.8.0
throughout. This gate moved 28 savings-goal contributions out of `Goal` and into
the one transaction ledger; it built no screen, added no component and wrote no
MVP-local override of any DS rule. **No `G` entry opened, closed or changed, so
the tally is unmoved.**

**EVERY OPEN ENTRY CARRIED FORWARD UNCHANGED** — G6, G13, G14, G17 (prop half),
G19–G23, G28–G33 and `MODEL-1`, all still registered, all still deferred, and
the G33 workaround class still in its two files carrying its removal condition.
UI-3 is still deferred to a native repackage.

### `MODEL-2` — OPENED: the link picker offers savings transfers as receipt targets

> **⚠ CLOSED AT MVP GATE 79 (2026-10-01) — see §2v.** `canCarryReceipt` replaced
> both `.filter((t) => t.amount < 0)` calls, the picker went 50 outflows in 14
> month groups to 20 purchases in 3, and the eight `view-picker` / `view-replace`
> baselines record it. Everything below is Gate 77's record and is left as
> written, including the "fix, if Teku wants one" paragraph — the fix shipped is
> BROADER than the one proposed there, and §2v says why.


**NO `G` NUMBER, FOR `MODEL-1`’S REASON.** This is entirely MVP logic in
`src/flows/finance/components/TransactionPicker.tsx` and `src/data/autoMatch.ts`;
no DS release can close it, so a number would sit in the tally unable to move.
**Teku may rename it; the naming is Claude’s and is flagged as such.**

**THE FINDING.** The manual link picker lists every OUTFLOW in the ledger,
grouped by month — `.filter((t) => t.amount < 0)`, applied once, which is the
whole of its selection rule. Gate 77 put 28 savings-goal contributions into that
ledger as negative rows, so the picker now offers "Bali Trip −RM 250.00" and
"Emergency Funds −RM 900.00" as things a photographed receipt could be linked to.

**MEASURED, NOT PRESUMED.** Before Gate 77 the picker listed 22 outflows in 3
month groups; it now lists 50 in 14. The `[overlay:view-picker]` and
`[overlay:view-replace]` baselines record it.

**IT IS NOISE, NOT A DEFECT, AND THE DISTINCTION MATTERS.** A savings transfer
has no receipt, so nothing a user links there is correct — but nothing is broken
either: the link is a deliberate user action, `linkReceipt` writes only the
receipt collection, and no amount moves. What it costs is a longer list to scroll
past on the way to the row the user wants.

**AUTO-MATCH IS UNAFFECTED, AND THAT WAS CHECKED RATHER THAN ASSUMED.**
`candidatesFor` requires the MERCHANT to agree as well as the total and the date,
and no receipt’s merchant matches "Bali Trip" or "Emergency Funds". The
leave-one-out figures are unmoved.

**THE RANKING IS ALSO UNAFFECTED TODAY, BY COINCIDENCE RATHER THAN BY DESIGN —
WHICH IS THE PART WORTH WRITING DOWN.** `rankedSuggestions` admits a row on an
EXACT TOTAL ALONE, so a contribution whose magnitude equalled a receipt total
would enter the Suggested list and could outrank the correct row. The eight
contribution magnitudes {200, 250, 340, 500, 540, 900, 1000, 1500} happen to
intersect none of the ten receipt totals {26.29, 79.18, 96.14, 98.26, 137.59,
263.20, 320, 429.19, 830.83, 2647.67}. **A future contribution of RM 320.00 would
collide**, and nothing in the code prevents it.

**THE FIX, IF TEKU WANTS ONE, IS ONE PREDICATE:** exclude rows carrying a
`goalId` from the picker’s `outflows`, and from `rankedSuggestions`. It was NOT
done here because Gate 77 was scoped to moving the data and because "a receipt
cannot belong to a savings transfer" is a product claim rather than a derivable
one — a user photographing a bank slip for their own records is not obviously
wrong. **Out of scope here** (Gate 77, 2026-10-01).

### Nothing was removed from this register at this gate.
## 2u. Status at MVP Gate 78 (2026-10-01) — the goal drill-down and its contributions sheet

**NO DS RE-PIN.** v2.8.0 throughout. This gate built one route, one sheet and
one shared row component, all of them composition over DS exports. **ONE `G`
ENTRY OPENED — G48 — and nothing closed, so the tally moves by one.**

**EVERY OPEN ENTRY CARRIED FORWARD UNCHANGED** — G6, G13, G14, G17 (prop half),
G19–G23, G28–G33, G44, `MODEL-1` and `MODEL-2`, all still registered, all still
deferred, and the G33 workaround class still in its two files carrying its
removal condition. UI-3 is still deferred to a native repackage.

### G48 — OPENED: `ChartLegendItem`'s `contribution` variant paints its title subtle, where Figma binds the default text colour

| | |
|---|---|
| **Component** | `ChartLegendItem`, `variant="contribution"` |
| **Kind** | `token-mismatch` |
| **Found at** | MVP Gate 78, building the goal drill-down's Recent Contributions rows |
| **Status** | OPEN. Shipped as the DS paints it; no MVP-local override was written (rule 3). |

**THE DS SIDE, read from the pinned v2.8.0 source.**
`ChartLegendItem.css` declares:

```css
.mn-chart-legend-item--legend .mn-chart-legend-item__title {
  color: var(--mapped-text-default-default);
}
.mn-chart-legend-item--contribution .mn-chart-legend-item__title {
  color: var(--mapped-text-subtle-default);
}
```

and the component's own doc comment describes `contribution` as "(medium
weight, **subtle title color**)", so the subtle binding is deliberate rather
than a slip.

**THE FIGMA SIDE, read through the remote connector on `879:6552`.** All four
`list/chart legend` rows on `Finance_Plan_drilldown` (`1266:14344`) bind their
TITLE to **`text/default/default`** (`#363c43`) and their SUBTITLE to
`text/subtle/default` (`#6b7786`), with the title at `body/m-medium`. So the
frame agrees with the DS on weight, on the subtitle and on the amount, and
disagrees on the title colour alone.

**MEASURED IN THE RENDER:** the title computes `rgb(107, 119, 134)` — the subtle
token — against the amount's `rgb(54, 60, 67)`. Visible in the twelve
`finance-plans-goals-*` baselines as a lighter "Auto Save" / "Manual Top-Up"
beside a darker amount.

**WHY IT SHIPPED AS-IS.** The variant is correct in every other respect and is
the component the DS explicitly ships for this surface ("Recent contributions
item"); an MVP-local `color` on `.mn-chart-legend-item__title` would be the
equal-specificity override on DS appearance that Gate 13 removed on measurement.
Rule 3: report, do not override.

**WHAT CANNOT BE SETTLED FROM HERE.** The `list/chart legend` COMPONENT SET
lives in the DS file (`xhA5ARVgSeD3gA41lYDqST`), which this gate is barred from
reading, so it is not knowable from the case-study file whether Figma's
`contribution` VARIANT binds subtle and this instance overrides it, or whether
the variant itself binds default. **The DS round should read the component set
before deciding which side moves.**

### Recorded, NOT registered — the `body/sm` line-height is a deliberate responsive token

Three heights on the new screen come in 4px under Figma's: the Target row and
the Recent Contributions heading render **16** against a drawn 20, and a
contribution row renders **44** against a drawn 48 (title 24 + gap 4 + subtitle
**16**).

**ONE CAUSE, AND IT IS A DS DECISION RATHER THAN A DEFECT.** `globals.css`
declares `--responsive-font-copy-body-sm-line-height: 16px` and raises it to
**20px** inside `@media (min-width: 768px)`. Figma authors this app exclusively
at 375 and specifies 20, so every `body/sm` and `body/sm-semibold` in the app
renders 4px shorter than the frame says — which is why `.mvp-section-header` has
rendered 16 since Gate 6, and why this is not new at Gate 78.

**NO `G` NUMBER.** Nothing is wrong with the component; the DS has a responsive
type ramp and Figma has one frame width. Registered here only so the next
session that measures a `body/sm` box against Figma does not open a gap for it.

### Recorded — `Finance_Plan_drilldown` carries a hidden, EMPTY `Bottom Sheet` instance

`873:6583`, 375 x 812, `hidden="true"`. `get_metadata` returns it with **no
children**, in the instance and in the main component alike, and
`get_variable_defs` on the frame attributes nothing to it. It is an unconfigured
component instance left on the canvas — the same shape as the bare `Field` Gate
49 found on both transaction-detail frames, and not built for the same reason.

**IT IS NOT A SPEC FOR THE CONTRIBUTIONS SHEET.** That surface is undesigned,
and Gate 78 built it under the 21 Sept ruling's second half. Recorded so a later
session that finds the node does not read it as a design it failed to implement.

## 2v. Status at MVP Gate 79 (2026-10-01) — transaction dispositions; `MODEL-2` CLOSED

**NO DS RE-PIN.** v2.8.0 throughout, and no DS file was read outside
`node_modules/@monarch/design-system/dist/`. This gate added no component, no
new file under `src/`, and no DS prop. **NO `G` ENTRY OPENED AND NONE CLOSED, so
the `G` tally does not move** — what moved is `MODEL-2`, which carries no `G`
number by design.

**EVERY OPEN ENTRY CARRIED FORWARD UNCHANGED** — G6, G13, G14, G17 (prop half),
G19–G23, G28–G33, G44, G48 and `MODEL-1`, all still registered, all still
deferred, and the G33 workaround class still in its two files carrying its
removal condition. UI-3 is still deferred to a native repackage.

### `MODEL-2` — CLOSED: the link picker offers purchases only

**THE MECHANISM, IN ONE PREDICATE.** `canCarryReceipt(t)` in `derive.ts` is
`transactionDisposition(t) === 'purchase'`, and it replaced the two independent
`.filter((t) => t.amount < 0)` calls the register named as the fix — one in
`TransactionPicker.tsx`'s row list, one in `rankedSuggestions`. Both sites now
call the same exported predicate rather than each carrying its own copy of the
selection rule, which is what the entry asked for.

**IT IS BROADER THAN THE FIX THE ENTRY PROPOSED, AND DELIBERATELY SO.** That
text said "exclude rows carrying a `goalId`". The predicate excludes every
TRANSFER, which also removes the two seeded Crypto Transfers to a person
(`txn-granddaughter-0911`, `txn-rachum-0910`) — rows that itemised nothing and so
cannot carry a receipt either, by the same argument. A `goalId` test would have
left those two in the list and would have had to be widened again the first time
a transfer without a goal appeared.

**MEASURED, BOTH WAYS.** The picker listed **50 outflows in 14 month groups**
and now lists **20 purchases in 3**. 30 rows removed = 28 goal contributions + 2
crypto sends. `txn-caring-0913` (RM 26.29), which `[overlay:view-replace]`'s
prepare step clicks, is a payment and survives; the ten linked receipts all point
at payments, so the picker still shows 10 linked + 10 free and
`receipt-glyph.spec.ts`'s discriminating guard is unaffected.

**THE RANKING WAS THE HALF THAT MATTERED, AND THE ENTRY SAID SO.** A row enters
the Suggested group on an EXACT TOTAL ALONE — no merchant, no date — so a
contribution whose magnitude equalled a receipt total could outrank the correct
row. The entry measured that the eight contribution magnitudes miss all ten
receipt totals today **by coincidence** and that a future RM 320.00 contribution
would collide. That coincidence is no longer load-bearing.

**⚠ `candidatesFor` WAS NOT CHANGED, AND THAT IS STATED RATHER THAN QUIETLY
LEFT.** Auto-match requires the merchant to agree as well as the total and the
date, which is why `MODEL-2` recorded it as unaffected and did not name it in the
fix. It remains COINCIDENTALLY safe rather than structurally safe: a transfer
whose merchant matched a receipt's could still be auto-linked, and nothing in the
code prevents it. It was left alone because auto-match is a WRITE path that
decides links at save time, and this gate was required to hold its measured
figures still — adding the predicate there is a one-line follow-up with zero
measurable effect on today's seed. **Flagged for whoever takes the next
auto-match gate.**

### Recorded, NOT registered — the transfer and income summaries are undesigned work

**NEITHER SURFACE EXISTS IN FIGMA, AND THAT WAS CONFIRMED BY MCP RATHER THAN
ASSERTED.** The remote connector was the path that worked (`figma-local` returned
`ECONNREFUSED`); `whoami` authenticated before any read. Section `1266:14277`
("Receipt add and link | 28 Jan 2026") enumerates eight instances plus one
annotation and one component frame, and **both detail frames are the PURCHASE
shape** — `1266:14278` draws the "Add a receipt to track what you bought" prompt
and `1266:14279` the linked receipt. Flow 8's own section `1266:14327` holds three
frames, none of them a detail. The on-disk flow inventory's §9 table lists exactly
the same seven frames, so the two sources agree with **zero disagreements**.

So the row set, the two note lines and the suppression of the Transaction info
section are all Claude's judgement under the 21 Sept ruling. **No `G` number**:
nothing here is a DS shortfall.

### Recorded — `1266:14278` still carries the unconfigured `Field` Gate 49 found

`I1266:14278;1029:9930`, 343 × 44 at y=492, at the foot of the Content region.
Confirmed present at Gate 79. Gate 49 recorded it as a dropped instance with the
literal placeholder `Placeholder` and no label, and did not build it; nothing has
changed. **A node that exists but specifies nothing is still undesigned work** —
the same disposition as the hidden empty `Bottom Sheet` on the goal drilldown
(§2u).

### Recorded — `BankHolding.accountNo` exists and the transfer summary does NOT print it

The From row names the account ("Main", "Joint Account", "Marge's Wallet") and
stops there. `FiatAccount` carries no account number, but `BankHolding` does —
`'•••• 8842'` and `'•••• 3160'`, both marked AUTHORED in `holdings.ts` and both
absent from Figma — and `CryptoWallet` has no counterpart at all.

**TWO SHAPES FOR ONE ROW IS WHY IT IS OMITTED.** Two of the five non-contribution
transfers move through a wallet, so a masked number would appear on some From
rows and not others. Adding it is one template literal in `accountDisplayName`
and four re-minted baselines. **Teku's call.**

### Nothing was removed from this register at this gate.

## 2w. Status at MVP Gate 80 (2026-10-02) — commitment detail, smart insight, education; no DS change

**NO `G` NUMBER WAS OPENED OR CLOSED, AND THE TALLY DOES NOT MOVE.** Three new
surfaces were built entirely from shipped DS components, and the one thing that
looked like a gap was ruled by Teku into an MVP composition instead (below).
The pin is v2.8.0 throughout; no DS file was read outside `node_modules` and the
sibling checkout, and none was written.

### THE DS WAS BUILT FOR THIS GATE, WHICH IS WHY THERE IS NO GAP

Two v2.7.0 additions turned out to name this flow explicitly, and both were
found by reading the shipped `.d.ts` rather than by guessing:

- **`CardDataDisplay.orientation` and `.sizing`.** The doc comment names
  `casestudy_02 886:7320, 311×56` — the exact node Figma draws as a DETACHED
  copy of the card for the insight panel's Savings row — and lists "Flow 11's
  147.5, 163.5 and 311px tiles and rows". Measured at render: the detail's
  cards are **163.5** and the insight's compare tiles **147.5**, both Figma's
  numbers to the decimal.
- **`InlineMessage` tone `ai`.** Its own comment says it IS Figma's
  `❖ System message` `appearance=ai` variant (`1201:16589`) and reproduces its
  Blue/400 → Blue/500 → Violet/500 gradient. It also supplies the leading
  `icon_aiinsights` glyph, so the app passes none.

### Ruled, NOT registered — the education panel’s multi-colour hero

**TEKU’S DECISION 1 = B, 1 OCTOBER 2026.** Figma `1266:14342` draws a 43×43
spot illustration — a yellow bulb with a blue sparkle — as a RAW FRAME, not a
component instance. The DS ships no multi-colour illustration anywhere, and
`Icon` renders single-colour `currentColor`, so the drawn treatment is not
expressible with DS parts.

**IT WAS PUT TO TEKU RATHER THAN WORKED AROUND**, because rule 3 and this
gate's stop condition both say a DS change is escalated. He ruled it MVP-only:
the DS already ships this exact MARK (`icon_aiinsights`) and already expresses
"AI" with a gradient, so the hero is that glyph in an `IconObject color="ai"`
badge and **no DS release is needed**.

**THE CONDITION HE SET IS THE INTERESTING HALF: the gradient must be the DS’s
own token sequence, read from the DS and never hand-mixed, or the three AI
surfaces drift.** Not one line of gradient is written in `src/`. Measured live
in both places:

```
banner  .mn-inline-message--ai  linear-gradient(90deg,
          rgb(54,139,255) 2.404%, rgb(4,110,255) 28.942%, rgb(223,90,246) 100%)
hero    .mn-icon-object--ai     linear-gradient(132.61deg,
          rgb(54,139,255) 7.662%, rgb(4,110,255) 27.411%, rgb(223,90,246) 78.849%)
```

Same three tokens — `--brand-blue-400`, `--brand-blue-500`, `--brand-violet-500`
— in the same order, from two DS rules. The angles and stops differ because each
component has its own geometry, which is the DS's business and not a drift.
`commitment-detail.spec.ts` asserts membership AND order against the resolved
token values, so a DS change to either rule reddens it.

**THE DIVERGENCE IS RECORDED, NOT HIDDEN:** a 40px gradient badge where Figma
draws a free-standing 43px yellow bulb. 43 is not a ramp step; `xl` is 40 and
`xxl` is 56.

### Recorded — the Plans-tab promotion banner is UNCONFIGURED, and out of scope

`I1266:14339;870:6776` has its title set to "Maxis Promotion Available." and
nothing else: its body is the component’s own literal placeholder **"Short and
brief"**, its action reads **"Button"**, and both of that action’s icon slots
carry placeholder glyphs. **No savings figure appears on it at all.**

**THIS CORRECTS A FALSE CLAIM IN THE RECORD.** `CLAUDE.md`’s Gate 76 section
stated that this banner reads "RM69/month Potential Savings." It does not and
never has; the figure appears to have been carried across from a sibling frame.
Corrected in place at Gate 80 on Teku's instruction — a false claim in the
record is worse than a missing one.

**OUT OF SCOPE, SO THE PLANS TAB DRAWS NO BANNER.** There is nothing to
transcribe from a placeholder, and configuring the node is a Figma edit and
Teku's call. The commitment detail carries the configured banner, and it is the
only entry point to the smart insight this app ships — where the Flow 11 plan
anticipated two.

### Recorded — three surfaces, one savings figure, and Figma disagrees with itself

Measured across all four places the promotion appears:

| node | prints |
|---|---|
| `1266:14341` smart insight | Current **120.00** / Suggested **70.00** / "Save RM **50**/month" / "RM **600**/year" |
| `1266:14343` detail banner | "RM **50**/month Potential Savings." |
| `1266:14342` education’s UNDERLYING insight layer | "Save RM **51**/month" — beside "RM 600/year", and 51 × 12 is 612 |
| `1266:14339` Plans-tab banner | unconfigured (above) |

**TEKU HAD ALREADY CORRECTED THE FRAMES**; earlier handoffs recorded them as
still printing RM 69 and RM 51, and only the education underlay still does. His
ruling of 30 September stands: 120 and 70, saving derived, and the 51 is an
error that must not be reconciled back. The app stores the two prices only.

### Recorded — `golf_course` exists in the DS because Figma draws this row

Independent corroboration that the seven-row frame is the real one: the icon
shipped in the DS registry at v2.7.0 as a CUSTOM Monarch asset
(`Assets/icons-custom/golf_course.svg`), and the Golf Lesson commitment is its
only consumer anywhere.

**A FIGMA COMPONENT DESCRIPTION CARRIES MATERIAL KEYWORD LISTS EVEN FOR ICONS
THE DS SHIPS AS CUSTOM ASSETS**, so those keywords prove nothing about which
glyph a node draws. `golf_course`’s description reads like Material’s and the
asset is custom; Mortgage’s reads the same way and the asset IS Material. Both
were settled by comparing the rendered path geometry — see the Gate 80 section
of `CLAUDE.md`.

### Nothing was removed from this register at this gate.
## 2x. Status at MVP Gate 80-B (2026-10-02) — the Receipts filter; no DS change

No DS re-pin — **v2.8.0 throughout**, and no DS file was read outside
`node_modules/@monarch/design-system/dist/`. **No G entry was opened or closed,
so the tally is unmoved.** G33's `.mvp-receipt-viewer-modal` workaround is
untouched and still carries its removal condition. UI-3 is still deferred to a
native repackage.

Figma came in on the REMOTE connector, authenticated (`whoami` → Teku Cheong,
pro); `figma-local` refused with `ECONNREFUSED`. That is the same split as
Gates 78, 79 and 80.

### The override — Figma draws the chips INLINE and draws no sheet at all

**THE FRAME IS `1266:14283` AND IT WAS READ RATHER THAN ASSUMED.** Its
`Frame 452` (375×76) holds the search `Field` at y=0 and a hug-width
`Frame 467` (`I1266:14283;1033:11718`, **167×24**) at **y=52**, directly beneath
it. There is no filter sheet anywhere on the node, and no sort control anywhere
on it either — and none in the whole Flow 9 section (`1266:14277`), which is
eight frames, one annotation and one component frame.

**SO THE SHEET EXISTS ON TEKU'S 2 OCT RULING, NOT ON THE FILE**, and that is
registered as an override rather than presented as a transcription.

**THE SORT CONTROL'S PROVENANCE IS NOW SETTLED, which Gate 64 could not do.**
That gate built it from Ruling B alone because the local MCP refused, and said
so. Read at this gate: Figma draws no sort control on this frame. Gate 64's
caveat was correct and can stop being provisional.

#### What the frame DOES corroborate — the chip row is an APPLIED-filter row

Both visible chips are `Field` instances each carrying a **close glyph**
(component `725:3652`, "cancel, close, exit, stop, x"). A dismissible chip is an
applied-filter chip, not a static label — so the derived row this gate ships is
what the frame draws, and only the two decorative strings were wrong.

**AND THE TWO HIDDEN SLOTS ARE THE TRANSACTIONS ROW, COPY-PASTED.** Gate 48
recorded that `Frame 467` carries four slots with two hidden and that "the hidden
ones are not built", without recording what they say. They read:

| slot | x | label |
|---|---|---|
| `…;1033:11719` | 0 | **All** |
| `…;1033:11720` | 64 | **This Month** |
| `…;1033:11721` | 179, hidden | **Watson** |
| `…;1033:11722` | 179, hidden | **RM 0 - 500** |

"Watson" is a merchant this app's data does not contain — the same class of
Figma-only name as "Monarch Trust" — and "RM 0 - 500" is literally
`TRANSACTION_FILTER_APPLIED`'s amount chip. **So those two slots are NOT evidence
for a receipts merchant facet or a receipts amount facet**, and the gate that
reads them next should not take them as one.

Note the two visible slots sit at x=0 and x=64 — a **12px** step, which is what
corrected the MVP row's 8px gap at this gate.

### UI-4 — CLOSED at Gate 80-C: the Transactions filter sheet hides chips off-screen

**A DEFERRED ITEM, NOT A G ENTRY**, on the precedent 2r set for UI-1: it is an
MVP-side layout decision, not something a DS release can close, so it moves no
tally.

`.mvp-txn-filter__chips` is `display: flex; overflow-x: auto` with no wrapping,
and `src/index.css` hides every scrollbar globally. Measured in the browser at
375, DPR 2, with the sheet open:

| group | client | scroll | last chip's right edge | row's right edge |
|---|---|---|---|---|
| Date Range | 343 | **425** | **441** | 359 |
| Transaction Type | 343 | **449** | **465** | 359 |

So **"Last 30 Days" sits 82px past the visible edge and the last Type chip 106px
past it**, both with no scrollbar to say so. A user who does not discover a
horizontal drag cannot reach either option.

**THE RECEIPTS SHEET WRAPS INSTEAD, AND THE ASYMMETRY IS DELIBERATE.**
`.mvp-receipt-filter__chips` is `flex-wrap: wrap`; its Date Range row renders 94px
tall (two 42px rows plus a 10px gap) and shows all four options at rest.
Matching the ledger would have propagated a known discoverability defect into a
brand-new surface for the sake of symmetry, which is the trade this project
refuses elsewhere.

**FIXING THE LEDGER'S ROW IS TEKU'S CALL AND IT IS NOT FREE**: it moves the 12
`finance-transactions-{filter,merchant,applied}` baselines. Registered here so
the decision is a decision rather than a discovery.

#### CLOSED AT GATE 80-C — the rows wrap, and the 12-baseline estimate was 4

Teku ruled it on 3 Oct: `.mvp-txn-filter__chips` is `flex-wrap: wrap` and the
`overflow-x: auto` is gone.

**THIS OVERRIDES FIGMA, WHICH DRAWS BOTH ROWS SCROLLING.** Read at Gate 80-C
from `v9MI8jxTaXiJA234Hkanlf`, node `1266:14329`: `Frame 422` is a single 40px
line, **458 wide** in Date Range (`I1266:14329;826:6536`, four chips) and **454**
in Transaction Type (`I1266:14329;826:7135`, FIVE chips), both inside a 343
column — so the mockup clips the fourth date chip and the fifth type chip. The
override is recorded in `finance.css` beside the rule. Note Figma draws five
type chips where this app builds four; that is the third-taxonomy divergence
Gate 43 already recorded, not a new finding.

**⚠ THE ESTIMATE ABOVE WAS 12 BASELINES AND THE MEASURED COST IS 4** — only
`finance-transactions-filter-{375,430}-{light,dark}`. The other eight cannot
move, for two different reasons, and neither was checked when the estimate was
written:

| state | why it cannot move |
|---|---|
| `[overlay:merchant]` | the sheet SWAPS VIEWS IN PLACE, so the merchant view renders **zero** `.mvp-txn-filter__chips` — probed, not argued — and its panel already sits at the 764 cap (top 48) |
| `[overlay:applied]` | it declares `confirm`, so **no sheet is open at capture** |

Both were established by probe before the prediction was written, and the
pre-mint run failed exactly the four predicted files. **An estimate of which
baselines a change moves is not a measurement of it**, and the gap here was a
factor of three.

**⚠ THE RULING’S STATED PRECONDITION WAS CONTRADICTED BY MEASUREMENT, AND THE
RULING STILL STANDS.** The case for wrapping is that a scrollbar-less scroller
needs a peeking item. Measured at 375 before the change, these rows DID peek:
the fourth date chip sat at **330.61..440.66** against a row edge of **359**, so
**28.39px of it was visible**, and the fourth type chip showed **23.28px** of
129.41. What overflowed was 81.66px and 106.13px, not the whole chip — which is
also what the table above measures.

So the argument rests on the sliver being **UNREADABLE** — 28px of a bordered
pill is its left radius and no text — rather than on the chip being absent. **Do
not re-derive this as "nothing was visible."** The independent half of the case
is untouched and is what carries it: both rows wrap to **exactly two lines** at
both viewports (measured by injecting the rule before shipping it: each row
h 42 -> 94, `scrollWidth` 425/449 -> equal to `clientWidth`, the sheet panel
591 -> 695 and its top 221 -> 117, still inside the 764 cap), which is inside
the limit Material 3 sets for preferring a wrapped chip set to a scrolling one.

### Recorded, NOT registered — the Receipts tab has no empty state, and the filter makes that reachable

`ReceiptsTab.tsx` has said since Gate 48 that "NOTHING IN THE FRAME DRAWS ONE"
and that an emptied list renders as blank space under the add control, which is
"the honest placeholder for a state the design has not specified". Until this
gate the only way to empty it was to type a non-matching search term.

**A FILTER CAN NOW EMPTY IT WITHOUT TYPING**, and the suite photographs exactly
that: `[overlay:applied]` applies This Month + Unlinked, which matches 0 of 10
because every seeded receipt is linked. The baseline therefore shows two chips, an
add button and a large blank area.

**THAT IS THE DESIGNED OUTCOME OF AN HONEST BUTTON** — it reads
`Apply Filter · No results` before it is pressed — rather than a defect
introduced here. But a drawn empty state is now worth having, and Figma draws
none, so it is a design call rather than a build task.

#### SUPERSEDED AT GATE 80-C — built, as undesigned work

The last sentence above is the half that no longer holds. Figma still draws
nothing, and that does not make it a design call rather than a build task:
under the 21 Sept ruling, what Teku did not design follows Claude’s judgement,
so an undrawn state is undesigned WORK rather than blocked work.

`src/components/NoResults.tsx` now renders on BOTH filtered lists — the
Receipts tab and the ledger. The blank area this note describes is gone from
the four `finance-receipts-applied-*` baselines, which were re-minted at that
gate.

**IT IS A NO-RESULTS STATE AND NOT A FIRST-RUN EMPTY STATE, which are different
designs.** The first-run case is still unbuilt and still unreachable: nothing
can take either collection to zero records, because there is no delete-all and
no persistence to reset. It arrives with persistence, after the Flow 11
completion record, and the component carries an explicit instruction not to be
generalised toward it in the meantime.

### Recorded, NOT registered — two receipt axes were measured and deliberately not built

`Receipt` carries twelve fields. Four could back a facet; two were built.

| field | disposition |
|---|---|
| `capturedAt` | **BUILT** — the card prints it, so a user can see why a row was excluded |
| `transactionId` | **BUILT** — `null` is real and reachable (the viewer's Unlink writes it) |
| `merchant` | **NOT BUILT.** `receiptCapture.ts:502` reads `merchant: extracted.merchant ?? displayName`, so an unread capture's merchant IS its display name and the option list would offer `IMG_20261002_143012.jpg` as a merchant. The search box already matches this field |
| `total` | **NOT BUILT.** The card prints no total, so a range would exclude rows for a reason nothing on screen shows — and an unread total is stored as `0` (Gate 58), so any floor above zero silently drops every unread receipt |

A third axis is serviceable and was left out on purpose: `receiptReadFailed` is
derived from stored fields alone and the Gate 60 advisory already surfaces it per
card. It is not built because **0 of the 10 seeded receipts fail**, and the link
facet is already degenerate on one side there — two degenerate axes make a sheet
that demonstrates nothing.

### Nothing was removed from this register at this gate.

## 2y. Status at MVP Gate 80-C (2026-10-03) — filter-surface consistency; no DS change

**NO DS RE-PIN.** v2.8.0 throughout, and no DS file was read outside
`node_modules/@monarch/design-system/dist/`. **No G entry moved and the tally is
unchanged**: nothing in the DS was overridden and no DS geometry was fought.

Two changes, both already recorded above where their items live: **UI-4 is
CLOSED** (the ledger’s chip rows wrap, overriding Figma on Teku’s 3 Oct ruling),
and the **Receipts empty-state note is SUPERSEDED** (a no-results state is built,
on both filtered lists).

### Recorded, NOT registered — `NoResults` is a DS promotion candidate

**NOT A `G` ENTRY, AND NOT A GAP THIS APP IS WORKING AROUND**, which is what
keeps it out of the tally. It is a composition of three shipped components —
`IconObject`, `Icon`, `Button` — and nothing had to be overridden to build it.

What makes it worth recording is that the PATTERN is general and the DS ships
none of it. Searched at this gate against `xhA5ARVgSeD3gA41lYDqST`: a component
search for an empty state returns `crop_3_2` and `Scrollbar container`, and one
for an illustration returns `Header` and `img/bg01`. So there is no empty-state
component — and no illustration primitive either, which is the same absence Gate
80 recorded when it built the education hero from an `IconObject` badge rather
than from Figma’s 43px spot illustration.

**THE CONSEQUENCE FOR THE MARK IS WORTH STATING PLAINLY: there IS room for an
illustration and there is no illustration to put in it.** Measured on the
Receipts applied state at 375, **403px** between the add button’s bottom edge
(310) and the nav band’s top (713). Authoring artwork is not a build step — the
Gate 24 icon census and the Gate 76 goal images are both precedents for stopping
at that line — so the mark is an `IconObject` badge carrying `filter_list`, which
names the CAUSE of the state. **It is not an illustration and is not claimed to
be one.** `search` was the other glyph candidate and is wrong whenever the search
box is empty, which is the common case; `search_off` is not in the registry
(counted at **109** under v2.8.0).

For the DS round, beside the illustration gap. Two consumers today in two flows,
which is the same test that promoted `ComingSoon` out of `flows/homepage/` at
Flow 7 — so if the DS declines it, it stays in `src/components/` and nothing has
to move.

### Recorded — the component renders NO DS `Label`, deliberately

`section-headers.spec.ts` fails on any DS `Label` outside a
`.mvp-section-header`, and **`.mvp-coming-soon` is on its `BYPASS_EXCEPTIONS`
list for exactly that reason** — its "Coming soon" pill IS a status chip. A
no-results state is not a status; it is a message plus a way out. So `NoResults`
renders no `Label`, **adds no exception to that guard**, and the Gate 78 shape is
unchanged. Gate 78 added `ComingSoon`’s sibling exception the hard way, by
shipping a `Label` and watching six tests go red; reading the guard first is what
avoided a repeat.

### Nothing was removed from this register at this gate.

## 2z. Status at MVP Gate 81 (2026-10-05) — the first money writer; one DS gap opened

**THE TALLY MOVES BY ONE: `G49` IS OPENED AND NOTHING IS CLOSED.** `MODEL-2` was
closed at Gate 79 and this gate collected on it (see below) without reopening it.

Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop
half, G19–G23, G28–G33, G44, G48, `MODEL-1`, `UI-3` and `UI-4`. **No MVP-local
override was added for any of them**, and the `G33` workaround class is
untouched and still carries its removal condition.

### `G49` — OPENED: `SelectTransfer`'s currency picker cannot be suppressed

**WHERE.** `SelectTransfer`, the DS's transfer-amount control. Figma uses it for
the "Target Amount" field on `Finance_Plan_add goal` (`1266:14340`), so it is the
component this flow's only DRAWN form reaches for when it needs a money input.

**THE PROBLEM.** The component renders its currency picker UNCONDITIONALLY —
read from source at v2.8.0, `SelectTransfer.tsx`, where `currencyPicker` is
built with no guard and placed in both the `attention` and the standard branch.
It always emits:

```
<button type="button" class="mn-select-transfer__chevron"
        aria-haspopup="listbox" aria-label="Choose currency"
        onClick={e => { e.stopPropagation(); onCurrencyClick?.() }}>
```

There is no `showCurrency`, no `currency={false}`, and no variant that omits it.
So in a SINGLE-CURRENCY app the control ships **a button that is drawn, has an
accessible name, is announced as opening a listbox, and cannot do anything** —
`onCurrencyClick` is optional and the optional call is a no-op. That is exactly
what Gate 44 ruled is worse than no control at all, and the ruling that removed
the default-value filter chips for the same reason.

**A SECOND, SMALLER HALF.** The amount `<input>` carries `role="combobox"` with
`aria-expanded`, unconditionally. `showMenu` is correctly guarded (`open &&
!!menuSlot`), so no empty dropdown renders — but a plain amount field still
announces as a combobox with nothing to expand.

**WHAT THE MVP DID: NOTHING, AND IT USED A DIFFERENT COMPONENT (rule 3).** The
Top-Up form takes DS `Field` `type="number"` with the currency in the LABEL,
which is this app's settled money input — `BudgetFormModal`'s "Amount (RM)" and
`ReceiptEditor`'s "Total (RM)", both already shipped. **No MVP-local rule hides
the chevron**, because hiding a DS control from the outside is the
equal-specificity override on DS internals that Gate 13 removed on measurement
and that `G15` was deliberately left unfixed rather than commit.

**GATE 81-B WILL USE `Field` FOR ADD-A-GOAL'S AMOUNT TOO, AND THAT IS DECIDED, NOT
LEFT OPEN.** Figma draws that form's "Target Amount" as `Select / Transfer`, so
a faithful build would put two different components on the two money inputs of
one flow. The two inputs matching each other outranks fidelity to one frame —
the same call already taken on two-decimal money against Figma's "RM 700" and on
the padded day against its "1 Oct". **It is a recorded divergence from
`1266:14340`, not a defect**, and it is what makes G49 un-reached by this app at
all: until the DS adds a way to suppress the currency picker there is no caller
for `SelectTransfer` here.

**THE FIX IS DS-SIDE AND SMALL:** a `showCurrency?: boolean` (or treating an
absent `currencyLabel` AND absent `onCurrencyClick` as "no picker"), plus
dropping `role="combobox"` when no `menuSlot` is supplied. `InlineMessage`'s
`isFramed` is the precedent for a boolean that removes a whole sub-element.

**`SelectWalletAccount` WAS CHECKED AND IS NOT THE ANSWER EITHER.** It is a
crypto control — `labelCrypto`, `labelWallet`, `labelAmtCrypto` — and its
dropdown is an app-provided `menuSlot`, so using it for a fiat source would mean
supplying the very picker view this gate established is not needed.

### `MODEL-2`'s residual is CLOSED — `candidatesFor` now filters on disposition

Gate 79 closed `MODEL-2` by routing the link PICKER and `rankedSuggestions`
through `canCarryReceipt`, and recorded `candidatesFor` — auto-match's own
candidate set — as deliberately untouched and "COINCIDENTALLY rather than
structurally safe", because that function also requires the MERCHANT to agree
and no seeded contribution's merchant tokenises like a receipt's letterhead.

**GATE 81 IS THE GATE THAT INVALIDATED THE COINCIDENCE, WHICH IS WHY IT WAS DONE
FIRST.** A Top-Up writes a row whose `merchant` is the GOAL'S OWN NAME, so the
set of merchants a contribution can carry is no longer bounded by the seed: a
receipt whose letterhead tokenises like a goal name, for the same total within
three days, could have been auto-linked to a savings transfer. Nothing would
have reported it — an auto-link is silent and moves no amount.

`candidatesFor` now begins its filter with `canCarryReceipt(t)`, so the matcher,
the picker and the Suggested block are one predicate rather than three. **Zero
measurable effect on the present data**, which is the point: it had to land
before a writer could produce the row the coincidence did not cover.

Proved rather than asserted, in `e2e/automatch.spec.ts`: a row built to defeat
every other clause — same merchant, same total, same day — IS a candidate as a
`payment` and is NOT one as a `transfer`, and all 28 seeded contributions are
individually asserted to fail `canCarryReceipt`.

### Recorded, NOT registered — two instrument findings, not defects

**1 · THE BROWSER PANE'S ACCESSIBILITY DUMP REPORTS A RADIO'S `value`, NOT ITS
COMPUTED NAME.** `read_page` rendered the Top-Up source options as `radio "main"`
and `radio "joint"` — the ids — which reads as a missing label. It is not: DS
`Radio` wraps its `<input>` in the `<label>` that carries the text, which is a
valid implicit association, and the real computed names are
`Main · RM 27,978.59` and `Joint Account · RM 15,000.00`. Confirmed twice —
by reading `closest('label').innerText` in the page, and by Playwright's own
`getByRole('radio', { name })` resolving the element. The same dump reports DS
`Button`s with NO name at all while their text content is present.

**USE PLAYWRIGHT'S COMPUTATION, NOT THE PANE'S TREE, TO ANSWER AN ACCESSIBLE-NAME
QUESTION.** The pane is still the right instrument for layout and for looking at
a render; it is not the authority on names.

**2 · A DS `Radio`'s NATIVE INPUT CANNOT BE `.check()`ed.** The input sits under
`.mn-radio__icon-wrap`, which intercepts the pointer, so Playwright retries until
it times out. That is ordinary custom-radio markup rather than a defect — the
`<label>` is the control a user operates, and clicking it works. Recorded because
the failure reads like a broken control and costs a test a 30-second timeout to
diagnose.

### Nothing was removed from this register at this gate.

## 2aa. Status at MVP Gate 81-B (2026-10-07) — the goal lifecycle

**THE TALLY DOES NOT MOVE. NOTHING IS OPENED AND NOTHING IS CLOSED.** Five
writers shipped over DS components this app already uses, every one of them
through a seam the DS documents, and the one new composition — a single-select
picker view — is the DS's own `OptionList` behaving exactly as its prop doc
describes. There was no point at which a DS change was needed, and the gate's
stop condition on that never engaged.

Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop
half, G19–G23, G28–G33, G44, G48, G49, `MODEL-1`, `UI-3` and `UI-4`. **No
MVP-local override was added for any of them**, and the `G33` workaround class
is untouched and still carries its removal condition.

### `G21` now has a SECOND adopter, and that is recorded rather than re-opened

`Select` renders `aria-expanded` unconditionally, so a trigger that NAVIGATES
rather than opening a popup permanently announces a collapsed popup that does
not exist. The budget form's category trigger has had it since Gate 74-B; the
goal form's **Funding Source** trigger is the second, built the same way and for
the same reason (`isOpen={false}`, the open request intercepted, no `menuSlot`).

`SelectProps` still exposes no role or aria passthrough, so there is still
nothing an app-side override could reach. The entry is unchanged; only its
adopter count is.

### `G49` is unchanged, and this gate is the second caller that routes around it

`SelectTransfer`'s currency picker cannot be suppressed, which is why Figma's
**Target Amount** field — drawn as a `Select / Transfer` on `1266:14340` — ships
here as a `Field type="number"`. That is the disposition G49 already records
("until the DS adds a way to suppress the currency picker there is no caller"),
collected on rather than revisited.

### ⚠ NOT A GAP — `Field` and `Select` take the VISIBLE LABEL as their name

**RECORDED BECAUSE IT COST TWO FAILED ASSERTIONS AND IT WILL COST MORE.** Both
components render a real `<label>`, and that label — plus the required marker —
IS the control's accessible name. The `ariaLabel` prop is documented as the name
to use *when there is no visible label*, so with one supplied it is inert.

Two consequences, both measured during this gate:

- **A LOCATOR BUILT ON `ariaLabel` RESOLVES NOTHING.**
  `getByRole('spinbutton', { name: 'Target amount in ringgit' })` timed out;
  `getByLabel('Target Amount (RM)')` is the convention that works, and the one
  `budget-writers.spec.ts` already uses. A harness `controlName` must likewise
  name what RENDERS: `'Funding Source'`, capital S, not the prop's
  `'Funding source'`.
- **THE APP PASSES A DIFFERENT STRING IN `ariaLabel` AT ROUGHLY TEN SITES** —
  "Amount in ringgit" beside a label reading "Amount (RM)", and so on — in
  `BudgetFormModal`, `ReceiptEditor`, `TopUpModal` and now `GoalFormModal`. Every
  one of those strings is dead. It is not a defect and it is not a gap: passing
  both is the documented fallback shape. It is a reading hazard, because the
  source says one name and the accessibility tree says another.

**NO `G` NUMBER AND NO FIX HERE.** The DS behaves as documented, so there is
nothing for a DS release to close, and stripping ten redundant props is churn
in four files for no behavioural change. Flagged for Teku as a tidy-up.

### ⚠ NOT A GAP — a `Toggle` is operated by its label, not by its input

`Toggle` paints a `.mn-toggle__track` over a visually-hidden checkbox, so a
click aimed at `[role="switch"]` is intercepted by the track and retries until
it times out. **Click `.mn-toggle`**, the `<label>`, which is what a user taps
and what forwards the event. Standard markup, correct behaviour, and worth
writing down only because the obvious locator is the wrong one.

### ⚠ NOT A GAP — a state updater must be pure; nesting one setter in another cost RM 5,040.00

**RECORDED BECAUSE IT HAPPENED, WAS CAUGHT BY ONE ASSERTION, AND NO BASELINE
COULD HAVE CAUGHT IT.** A first `deleteGoal` put `setTransactions` and
`setFiatAccounts` inside the `setGoals` updater, so all three writes would land
after the guards had passed. React 18's StrictMode double-invokes an updater to
surface impurity, so both nested setters fired twice: the funding account was
credited 2 x RM 5,040.00 against a goals total that fell once, and net worth
went RM 481,038 -> RM 486,078 on an operation that must not move it.

- **The net-worth assertion in `goal-writers.spec.ts` was the only thing that
  caught it.** Every other figure on every other screen was correct, and no walk
  state photographs the net-worth hero after a delete.
- **The fixed shape is three sibling, pure updaters,** each validating its own
  atom, as `topUpGoal` has. React batches them because they share one event
  handler, which is what makes the write atomic. Nesting buys nothing and breaks
  purity.
- **It is a DS-independent defect class.** It belongs to any mutator that writes
  more than one atom, which is every writer Flow 11 adds from here on.
- **Mutation `M10` re-nests the setter** and proves the net-worth test still
  fails when it is reintroduced.

**NO `G` NUMBER**: nothing in a DS release can close it.

### ⚠ NOT A GAP — a name check the surrounding chrome also satisfies cannot see a fallback

**RECORDED BECAUSE THE MUTATION PROOF FOUND IT, AND IT IS A TEST-DESIGN CLASS
RATHER THAN A ONE-OFF.** Mutation M11 broke the line that lets a deleted goal's
history row read its name from the row's own `merchant`. The test written to
protect that — `sheet.toContainText('Bali Trip')` — stayed green, because the
sheet's title prints the same string. The assertion was true, and true for a
reason that had nothing to do with the thing it named.

- **The class:** an assertion on a value that appears in more than one place on
  the page is only as strong as the weakest place. If a fallback and its
  surrounding chrome produce the same text, a broken fallback is invisible.
- **The fix is scoping, not stronger wording.** The assertion now reads the
  movement-summary `<dd>` beside the `<dt>` that says "From", via a helper that
  finds a row by its own label, so no other element can satisfy it. The same
  helper pins the To and Reference rows.
- **How it was found:** only by running the mutation. Reading the test, the
  assertion looked correct and the fallback looked covered.
- **Where else to look:** any test asserting a merchant, goal or account name with
  `toContainText` on a whole dialog, sheet or screen. A mutation that blanks the
  field the test claims to protect is the quickest check.

**NO `G` NUMBER**: nothing in a DS release can close it.

### The DS was adequate for every undesigned surface in this gate

Stated because the gate's stop condition was "anything that needs a DS change",
and it is worth recording that nothing did. Four surfaces have no Figma frame
anywhere in the file and all four were built from shipped parts:

| undesigned surface | built from |
|---|---|
| the Edit form | the Create form, prefilled — one component, a `mode` prop |
| the delete confirmation | `Modal` + one body line + `secondary` Cancel / `tertiary tone="error"` Delete, the shape `BudgetDeleteConfirm` and the receipt viewer's `ConfirmModal` already share |
| the Funding Source picker view | `Modal`'s `onBack` / `contentPadding="none"` plus `OptionList selectionMode="single"` — the Gate 74-B composition |
| the auto-save amount editor | `Modal` + one `Field`, with its rule derived from the form's own |

**AND THE SINGLE-SELECT PICKER NEEDED NO FOOTER, WHICH IS THE DS'S RULING AND
NOT THIS APP'S.** `OptionList`'s own prop doc says `'single'` "fires `onChange`
and `onDismiss` in ONE action, so the user returns to the form on one tap, and
there is no confirm button". The multiple-select pickers need a footer because
they have no natural done moment; this one is committed by the tap. So the
pattern's "verb plus count, disabled at zero" footer is absent here by the
component's design, not by an exception — the same place `§2s` records the
merchant picker's absent footer, reached by a different argument.

## 2ab. Status at MVP Gate 81-B, resumed (2026-10-07) — the `naturalWidth` race

**THE TALLY DOES NOT MOVE. NOTHING IS OPENED AND NOTHING IS CLOSED.** This is a
test-timing class, not a DS gap and not an app defect: no DS release can close it
and no app source changed.

### ⚠ NOT A GAP — reading `naturalWidth` the moment an image's container appears races the image load

**RECORDED BECAUSE IT FIRED TWICE IN ONE GATE AND PASSED EVERY FOCUSED RUN.**
`HTMLImageElement.naturalWidth` is 0 until the image has loaded. A modal or a
drill-down mounts its `<img>` before the bytes arrive, so a single read straight
after the container appears measures whether the cache was warm, not whether the
artwork works. Warm cache: the read passes. Cold cache, which is what a full
suite under load produces: it fails with `Received: 0`.

- **Site 1 — this gate's own test.** `goal-writers.spec.ts`, "choosing an image
  replaces it and REMOVES the "Ai Image" badge": failed once in a first full-file
  run, straight after `setFiles`.
- **Site 2 — an untouched Gate 80 test.** `commitment-detail.spec.ts`, "the insight
  opens from the banner and every figure on it is derived": failed in run 1 of the
  first three clean runs (974 passed, 2 failed) and passed in runs 2 and 3.
- **The sweep:** every `naturalWidth` and `.complete` in `e2e/`. Three racy sites —
  the two above and `goal-writers.spec.ts`'s placeholder-image read, which had a
  `src` attribute check before it but no load wait. `harness.ts`'s `settleImages`
  waits on `complete` first and is not racy. No other spec had the pattern.
- **The fix is a polled read, not a looser one.**
  `expect.poll(() => el.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0)`:
  same assertion, same threshold, same default timeout, no sleep and no retry. An
  artwork that never loads still fails at the poll — mutations M24 to M26 each
  stop only the image under test from loading (`srcset="data:,"`, or a corrupted
  blob URL) and prove it.
- **Why it hid:** every focused run of these tests, including a
  ten-repetition sanity run of the fixed versions (30 of 30), passes either way. Only the full suite, with
  a cold cache, exposes it — so the proof of a fix is clean full runs, not
  repetition.
- **Where else to look:** any assertion on `naturalWidth`, `naturalHeight`,
  `complete` or a rendered image size that is not preceded by a wait for the load.
  `settleImages` is the pattern to copy for a page-wide check.

**NO `G` NUMBER**: nothing in a DS release can close it.

## 2ac. Status at MVP Gate 81-C (2026-10-07) — the picker-view height standard; no DS change

**THE TALLY DOES NOT MOVE. NOTHING IS OPENED AND NOTHING IS CLOSED.** This registers a STANDARD for
the MVP's own composition and records two DS-side observations without numbering them. No DS release
is required by the fix, and none was proposed.

### THE STANDARD — a dropdown-in-form picker view holds the form view's height

**A picker view that replaces a form inside one overlay keeps the card at the FORM view's height, as
a FLOOR and never a fixed value. The items sit at the top, directly under the header, and the
remaining space stays empty.** The header row, title position, back control and close control do not
move between the two views.

*Why:* the picker is a view inside one modal, not a second dialog. A container that resizes on a
view change makes the header jump and the form vanish from behind the card, so the two views read as
two unrelated dialogs. (Engineering-practice evidence for the principle only — Blueprint's
`MultiStepDialog` #6721 and Ethyca's integration modal fides #7491 hold a stable height across steps;
openSUSE Agama's Popup #620 dropped a fixed `height` prop for forcing avoidable scrolling. These are
NOT measurements of any first-party product.)

*How, in this app (`GoalFormModal.tsx`, Gate 81-C):*

- both views in ONE CSS grid cell (`grid-area: 1 / 1`), so the cell is as tall as the taller view —
  no pixel height, no measuring;
- the form pane stays mounted and is `visibility: hidden` + `inert` + `aria-hidden` while the picker
  shows (`visibility`, not `display: none`, is what keeps the box in layout);
- the picker pane is mounted only while active;
- **the Modal footer slot is part of the floor** — it is passed in both views and is the hidden ghost
  in the picker view, because it is a slot outside the content region and holding only the content
  leaves the card short by the footer's height;
- `contentPadding` may still switch per view: it is sides only and cannot change the height.

*Measured:* Add 162 -> 572 and Edit 162 -> 638, card top 120 / 87 unchanged between views, at 375 and
430. The held height is per mode.

### THE RETROFIT LIST — the pickers NOT changed in this gate

**Earlier pickers are NOT changed by this gate. They are updated in the designated retrofit session
after the priority flows, not opportunistically.** The sweep found every dropdown-in-form view swap
in `src/`:

| site | host | height changes between views? | note |
|---|---|---|---|
| `BudgetFormModal.tsx:179` — Category | `Modal` | **yes, same shape** — form + footer collapses to a list with no footer | retrofit with the same standard; the footer slot must be held |
| `TransactionFilterSheet.tsx:372` — Merchant | `Sheet` | **different case** — hug-sized sheet; the merchant view already sits at the 764 cap (Gate 80-C) so it grows rather than shrinks | needs its own ruling: hold the filters view's height, or the cap |
| `GoalFormModal.tsx` — Funding Source | `Modal` | **fixed in Gate 81-C** | the reference implementation |

No code is shared between the three (each swap is inline), so the standard is applied by copying the
shape, and a shared component would be a retrofit-session decision.

### Recorded, NOT registered — the DS focus trap's candidate list ignores `inert` and `visibility`

`Modal.tsx`'s `getFocusable` filters candidates on `offsetParent !== null` only. `visibility: hidden`
and `inert` do not change `offsetParent`, so an inert pane still appears in the trap's list (measured:
14 candidates in the Add picker view, 9 of them in the held form and footer). The trap acts only when
focus sits on its first or last candidate, and no observable behaviour changed here, so the MVP did
not work around it (no `isDisabled` plumbing). **It will bite the first overlay that holds a hidden
view whose LAST focusable is hidden and whose visible last control needs the trap to wrap.**

### Recorded, NOT registered — the DS focus trap already leaks in the picker view

On the UNCHANGED tree, in the Funding Source picker view, Tab from the option row leaves the dialog for
the page behind it. The trap only intervenes when `document.activeElement` is its first or last
candidate; after the opening trigger unmounts, focus is on `body`, and the trap's last candidate
(an `input` in the list) is never the element the Tab walk lands on, so the wrap never
fires. The exact reason the last candidate is skipped was not isolated. Same walk before and
after Gate 81-C. A DS fix belongs
with the focus trap, not with the picker.

### Recorded — focus is NOT returned to the trigger on Back (the brief assumed it was)

After Back and after a pick, `document.activeElement` is `body` — the Funding Source trigger was
unmounted with the form before this gate and is hidden now. Pinned as `body` in
`goal-form-views.spec.ts`. A focus return is a behaviour change and belongs to the retrofit session
together with the same shortfall on the budget and merchant pickers.

### Recorded — the dark `OptionList` unselected row paints the page surface

In dark mode the unselected row inside a `Modal` paints near-black on the elevated card (visible in
the old and new `finance-plans-add-goal-source-*-dark` baselines alike). Not caused by this gate and
not worked around. DS-side.

### The cap

`Modal` still declares no `max-height` (`G33`), so the picker cannot be "at the cap" while the form
is not: the two views are equally uncapped, asserted at 375 x 560. A list longer than the form would
grow the card (the floor is a minimum); with two cash accounts no such fixture exists and none was
invented.

### Nothing was removed from this register at this gate.

## 2ad. Status at MVP Gate 82 (2026-10-09) — the spending history; no DS change

No DS re-pin (v2.8.0), no DS gap opened and none closed; the `G` tally does not move.
The seed gained 201 rows — 200 purchases and one refund, 21 Sept 2025 – 11 Sept 2026 —
and the ledger went 53 -> 254. See the Gate 82 section of `CLAUDE.md`.

### THE STANDARD — a change to the seed's shape is checked against seven things

Gate 82 is the second time a seed change reddened an assertion nobody swept for (Gate
54 was the first; Gate 77 the near-miss). So, for any change to the seed's shape — rows
added, removed, re-dated or re-amounted:

1. **the budgets' date ranges** — `countsToward` compares the date part, inclusive at
   both ends (`derive.ts:1725-1726`); a row inside a range moves a photographed ring;
2. **the `ledgerNow` anchor** (`derive.ts:666`, read at `:741`) — a newer row moves
   every Transactions date chip and the Homepage's two-row strip;
3. **the `receiptsNow` anchor** (`derive.ts:1343`, read at `:1377`);
4. **`candidatesFor` and `rankedSuggestions`** — an exact receipt total makes a row a
   suggestion, or an auto-match candidate;
5. **the date-chip counts and the filter ladders** — the harness's `applied` and
   `empty` prepare steps assert the Apply button's text at every rung;
6. **screenshot height** — a full-page capture of a seed-backed list grows with it;
7. **every assertion that COUNTS something on a seed-backed screen, re-read** — not
   only the visual walk. Gate 82's pre-mint run failed `link-editor.spec.ts:128` in
   both themes because it counted month headings under a Netflix search; the walk
   prediction was exact and this one was missed. Grep the suite for the old figures
   before predicting.

### Deferred items

**1 · Full-page captures of long lists grow with the ledger.**
- **Where:** every `/finance [tab:transactions]` walk state, `/finance/holding/main`,
  and the two link-picker states.
- **Problem:** the snapshot folder went 48 MB (at HEAD) -> 126 MB; each Transactions
  capture is 18,658 px tall and about 2 MB.
- **Decision: SOLUTION CONCLUDED, FIX PUT OFF.** Cap the capture height, or capture the
  viewport plus one scroll per state. The fix waits for the hygiene or retrofit session,
  because it moves the same 56 baselines again and is a different subject from the seed.

**2 · The harness clock precedes the newest ledger row.**
- **Where:** `PINNED_NOW` in `e2e/harness.ts` (15 Aug 2026) against `txn-ifruits-0912`
  (12 Sept 2026).
- **Problem:** pre-existing since Gate 53; a reader can mistake the harness date for the
  app's "today".
- **Decision: PAUSED.** Nothing reads the harness clock for ledger dates — the date chips
  anchor on `ledgerNow`.

**3 · No payment-method variety in the new rows.**
- **Where:** all 201 Gate 82 rows are `Card Payment` on `main`.
- **Problem:** the history shows one method and one account.
- **Decision: SHIPPED.** Revisit when a flow introduces other methods.

**4 · Merchants without a logo are absent.**
- **Where:** the seed — no electricity (TNB) or water bills.
- **Problem:** a utility-bill history is missing.
- **Decision: DEFERRED.** Logos are Teku's outstanding work and no fallback rendering
  exists for a merchant without one.

**5 · AIA is absent from the history.**
- **Where:** the seed.
- **Problem:** an annual premium would be realistic.
- **Decision: OMITTED.** Its RM 320 premium already carries a receipt, and a repeat would
  make the receipt-glyph test's amount key ambiguous.

### The receipt-eligible rows

129 of the 200 purchases are eligible for a receipt, and 89 are proposed (45% of all
purchases). **Amounts on that list are PROVISIONAL**: when a receipt arrives its printed
total wins (Gate 48). The full list is
`D:\Claude\_handoffs\gate82-phaseA\RECEIPT-ELIGIBLE.md`.

### Nothing was removed from this register at this gate.

## 2ae. Status at MVP Gate 83 (2026-10-09) — Flow 11 closed; no DS change

Additions only. The DS pin is unchanged at **v2.8.0**. Gate 83 wrote Flow 11's completion record
(`FLOW-11-COMPLETION.md`) and changed no code. **No `G` entry is opened or closed.**

### The count — INCREMENTAL, NOT RE-ENUMERATED

**48 entries, 29 closed, 19 open; the highest number is G49.** Derived from §2r's 46 / 29 / 17:

- two opened during Flow 11: G48 (§2u) and G49 (§2z) — so 46 + 2 = **48**;
- none moved to closed in §2s–§2ad (UI-1, UI-4, `MODEL-2` and its residual carry no `G` number) —
  so **29**;
- therefore 48 − 29 = **19** remain open.

The per-tag column is not restated, for §2r's reason. 24 is still a permanent hole.

### Still open from Flow 11, and where the record carries them

- **G48**, **G49**, **G21** (two adopters), **G22** (against `Menu` only), **G32**, **G33** — record §8.1.
- **`MODEL-1`** — unowned; residual RM 175.32 of the Monthly Budget from the Joint Account.
- **The zero-amount predicate** (`derive.ts:2112`) — OPEN. Gate 81 handed it to 81-B and 81-B did not
  address it. No `G` number: it is MVP logic.
- **The dark `OptionList` unselected row** (§2ac) — **OPEN, Teku's decision**: log it as a DS-round
  defect, or accept it as intended.
- **The DS focus trap** (§2ac, both notes) — DS round.

### Two small findings recorded here, not registered

- **`public/media/goals/README.md` says "Two images" and does not list `goal_placeholder.jpg`**
  (added at Gate 81-B: 600×204, 1,501 bytes, flat `#cfd5dc`). Its provenance lives only in
  `CLAUDE.md`'s Gate 81-B section.
- **Two stale comments:** `e2e/harness.ts:1164` (income gets no walk state — false since Gate 82) and
  the `src/flows/finance/PlansTab.tsx:30` header ("Add New" on neither heading — false since 81-B).
  Comment-only fixes at the next gate that edits either file.

### Nothing was removed from this register at this gate.

## 2af. Status at MVP Gate 84 (2026-10-09) — the data lineage map; no DS change

Additions only. The DS pin is unchanged at **v2.8.0**. Gate 84 wrote `MONARCH-MVP-DATA-LINEAGE.md`
and changed no code. **No `G` entry is opened or closed.**

### The count — INCREMENTAL, NOT RE-ENUMERATED

**48 entries, 29 closed, 19 open; the highest number is G49** — unchanged from §2ae, because nothing
was opened or closed.

### One DS-side finding, recorded and not registered

- **`HeaderBg` has no avatar click handler.** Its props are `variant, background, greeting, title,
  avatarSrc, avatarName, statusBarTime, searchValue, onSearchChange, hasNotification,
  onNotificationsClick, className` (`dist/components/Header/HeaderBg.d.ts:20` at v2.8.0). The
  persistence gate's Reset-data control is to open from the Marge profile picture, which `HeaderBg`
  renders (`HomepageScreen.tsx:68`, `FinanceScreen.tsx:91`). Under rule 3 that needs either a DS prop
  or a different entry point. **Not opened as a `G` number**: no surface has been designed against it
  and the entry point is Teku's decision. Map §8.4 and §10 R8.

### MVP-side findings, recorded here for the persistence gate (no `G` number — MVP logic)

- **Captured receipt ids restart at 1 on every load** (`receiptCapture.ts:31`, `:461`) and would
  collide with stored ids. Map §8.2, R5.
- **Object URLs in stored records** — `Receipt.sourceUrl`, `Goal.image` (upload), and the goal image
  URL copied onto ledger rows (`GoalDetailScreen.tsx:164`, `:232`). Map §8.2, R4.
- **A replaced or deleted uploaded goal image is never revoked** (page-lifetime leak). Map §9 D15.
- **Budgets, goals and receipts can already be emptied through the UI.** The Receipts tab at zero shows
  the no-results copy, whose "Show all receipts" action cannot help. Contradicts `NoResults.tsx:12-13`.
  Map §8.5, §9 D4.
- **Stale comments** in `AccountsProvider.tsx` (mutator, call-site and atom counts), `derive.ts:2193`
  (receipt ids) and `FinanceScreen.tsx:142-143`. Map §9 D5–D11. Comment-only fixes at the next gate
  that edits each file.

### Nothing was removed from this register at this gate.

## 2ag. Status at MVP Gate 85 (2026-10-10) — persistence; no DS change

Additions only. The DS pin is unchanged at **v2.8.0**. Gate 85 added `src/persistence/` (seven modules,
IndexedDB through `idb` 8.0.4) and changed no DS file. **No `G` entry is opened or closed.**

### The count — INCREMENTAL, NOT RE-ENUMERATED

**48 entries, 29 closed, 19 open; the highest number is G49** — unchanged from §2af, because nothing was
opened or closed. The full account, rulings and measurements are in `CLAUDE.md`'s "Persistence — the
first storage layer (Gate 85)".

### THE STANDARDS this gate leaves (MVP logic — no `G` number)

- **An edit to the seed resets every tester's saved data.** The seed fingerprint is a hash of the five
  seeds as authored, before the load-time backfills; a mismatch discards stored data on load and logs
  `seed-changed` (not a quarantine). **A seed gate must now also check this consequence** — Gate 82-style
  work on `src/data/*.ts` wipes every tester who has data.
- **The reload rule, restated.** Cross-screen assertions still navigate through the app's own controls
  (they prove the in-memory state); a persistence test reloads on purpose and asserts the data KEPT,
  after waiting for the write to commit.
- **Persist from committed state, never from inside an updater.** A state updater must be pure.
- **A stored shape and a runtime shape meet only at the storage boundary** (`boundary.ts`); the database
  never holds an object URL, and nothing here opens, clears or deletes another database
  (`keyval-store` is tesseract.js's).

### MVP-side findings from Phase B — reported, not fixed

- **Mutation `P5` passes: the image registry's `seen` guard has no test that can fail.** It protects an
  image adopted a moment before the record naming it commits, against a write already in flight. No test
  overlaps two writes.
- **Mutation `P10` exposed a weak assertion** (a hang, not an assertion failure, when `keyval-store` was
  deleted); strengthened in `e2e/persistence.spec.ts` and the whole set re-run.
- **A newer-schema store has four independent guards** (database closed; `flush`'s mode check; the
  schema check inside the write transaction; the revision guard). The test pins the outcome only;
  mutation `P8` removes all four.
- **"Change one seed value and the fingerprint test must fail" cannot be literal**: the test compares two
  values from the same seed. Proved instead by `P14` (forged stored fingerprint) and `P14c` (a
  value-blind fingerprint). A real seed edit was run as a control; the test stays green, as it must.
- **Coverage gaps against Phase A's design outline** — no test for the persistence of receipt link,
  unlink, edit, delete or replace; goal edit, delete, auto-save switch and amount; budget create and
  edit; a deleted receipt's bytes leaving the store; a deleted goal keeping an image its rows still name.
- **`AccountsProvider.tsx`'s header still says "a provider holding two arrays"** (it holds five atoms).
  Outside this gate's edit list; comment-only fix at the next gate that edits the file.

### Closed by this gate, from §2af's list

- **Captured receipt ids restart at 1 on every load** — closed: ids are `receipt-capture-<uuid>`.
- **Object URLs in stored records** — closed: the storage boundary swaps them for image ids.
- **An uploaded goal image was never revoked** — closed: an image is released when no committed record
  names it, in the same transaction that drops its bytes.
- The "no persistence" clause in `AccountsProvider.tsx` near line 114 — corrected.

### Deferred items, with where / what / decision

- **No `navigator.storage.persist()` request** (`store.ts`) — Firefox prompts, an undesigned UI. Solution
  concluded; fix put off.
- **No user notice on a save failure or a reset** (`diagnostics.ts`) — solution concluded; fix put off to
  the settings-modal gate.
- **Safari's seven-day cap** — a known platform limit; testers add the app to the home screen.
- **The theme is not persisted** (`ThemeProvider`) — solution concluded; fix put off to the
  settings-modal gate, read synchronously before first paint.
- **Date chips after a persisted write** — ruled 4A: a write dated after 12 Sept 2026 becomes the newest
  ledger row and "This Month" means its month until a reset. Revisit at the next seed re-dating.
- **`TransactionDetailSheet.tsx` reads seed `HOLDINGS`** — correct today (names only); a defect only if
  accounts can be renamed. Unowned.
- **An emptied collection persists** (map D4; the receipt library at zero shows a "Show all receipts"
  action that does nothing useful) — handed to the first-run empty-state gate.
- **Two `npm audit` high findings** (`js-yaml`; `source-map-js` via `vite` -> `postcss`) predate this gate
  and do not come from `idb` — paused to the hygiene round.
- **Whole-collection rewrites** stop being acceptable around 10,000 ledger rows (about 252 bytes a row) —
  solution concluded (a versioned migration to per-row records); fix put off until needed.
- **The one screen edit** (`GoalDetailScreen.tsx`: `registerImage` for `URL.createObjectURL`) was outside
  Phase A's closed list; accepted retroactively by Claude, 10 Oct; overturnable by Teku. Pinned by
  mutation `SC1`.

### Nothing was removed from this register at this gate.

## 2ah. Status at MVP Gate 85-B (2026-10-13) — persistence test coverage; no DS change

Additions only. The DS pin is unchanged at **v2.8.0**. Gate 85-B added one spec file
(`e2e/persistence-writers.spec.ts`, 21 tests) and changed no application file and no DS file. **No `G` entry is
opened or closed.**

### The count — INCREMENTAL, NOT RE-ENUMERATED

**48 entries, 29 closed, 19 open; the highest number is G49** — unchanged from §2ag, because nothing was opened or
closed. The full account, the proof table and the rulings are in `CLAUDE.md`'s "Persistence test coverage,
writer by writer (Gate 85-B)". Tests 1023 -> 1044 in 40 files; baselines 308 -> 308, digest
`735974705ab0ed2947f2afe2f773df2e2047052596b89bedf3111a4df7405cc9`, unchanged.

### §2ag's "coverage gaps against Phase A's design outline" — CLOSED, except what is named below

§2ag listed no persistence test for receipt link, unlink, edit, delete or replace; goal edit, delete,
auto-save switch and amount; budget create and edit; a deleted receipt's bytes leaving the store; and a deleted
goal keeping an image its rows still name. **All are now covered by KEPT-across-reload tests**, each proved by a
mutation that lands on its target assertion (negative control refused; 22 proved; one extra probe passed under
mutation — below). **Still untested, and unreachable from the UI** (review thread, 13 Oct): `addTransaction`
(Gate 48) and `adjustFiatBalance` (Gate 75) in `AccountsProvider.tsx` have no caller.

### MVP-side findings — reported, not fixed (MVP logic, no `G` number)

- **A second runtime image guard has no test that can fail.** `boundary.ts` `referencedImageUrls`'s
  ledger-row loop (mutation `I3b`) decides when an image's object URL is revoked in-session; removing it left
  `images iii` green, because the stored-side rule keeps the bytes and a reload restores the row. It is a sibling of
  Gate 85's `P5` (`images.ts` `seen`); both are documented and untested by ruling (R7).
- **Phase A's predicted landing for the `schema.ts:257` mutation was wrong** (it lands at the in-store
  assertion, not after the reload). Recorded in `CLAUDE.md`; both landings are pinned (`I2s`, `I2`).
- **The store helpers `readStore` and `storeIdle` exist twice** (`persistence.spec.ts` and the new spec).
  Accepted for this gate (R1). **Hygiene-round item: consolidate both into `e2e/harness.ts` in one gate.**

### F1 — OPEN with Teku (a product decision; no option recorded as chosen)

**A captured receipt's year-less printed date sits under the month it was ADDED.** Evidence, re-derived from
disk: the default "Date added" sort groups on `addedAtOf(receipt)` (`src/data/derive.ts:1069`), the added date is
stamped at capture with the clock (`src/flows/finance/receiptCapture.ts:548`), and the card prints the PRINTED
date with no year (`src/flows/finance/components/ReceiptCard.tsx:117`, `formatTimestamp`, defined at
`src/data/format.ts:121`). In the harness (clock 15 Aug 2026, `e2e/harness.ts:685`) a receipt printed
19 Sept 2025 reads "19 Sept, 00:00" under "August 2026"; Teku's device on 12 Oct 2026 read "October 2026". A
reload changes neither (pinned by `KEPT facts: a capture date label and its group heading are the same after a
reload`). It is existing behaviour, not a persistence effect, and it is the open year-less-label question
carried since Gate 83. The label was not changed.

The Receipts date FILTER tests the printed date (`filterReceipts`, `src/data/derive.ts:1380`, on `capturedAt`),
so the filter and the default grouping use different dates by design.

### F2 — a known limit, not a defect

The two capture-fact tests cannot see a lost fact on screen: a receipt with no stored fact defaults to a camera
retake and to date-read. Each therefore asserts the stored value, and its proof mutates the stored record.

### The ruling on who introduced added-date grouping (research, read-only)

Commit `be2bacd` (2026-09-19, tag `mvp-gate58`): "Gate 58 — an outcome-triggered second pass for photographs;
added-on ordering; em dash for unread figures". Gate 58 contains both the OCR second pass and the added-on
ordering. `CLAUDE.md` (lines 9577 and 9498) attributes the ordering to Teku, "18 Sept, option C".

### Deferred items, with where / what / decision

- **`images.ts` `seen` guard (Gate 85 `P5`) and `boundary.ts` `referencedImageUrls`'s ledger-row loop (`I3b`)** —
  untested; documented. An assertion-only edit cannot reach either: each needs a second overlapping write or an
  extra navigation step.
- **Duplicated store helpers** — see above.
- **F1** — Teku's.

### Nothing was removed from this register at this gate.

## 2ai. Status at MVP Gate 85-C (2026-10-14) — the in-memory image guard is covered; no DS change

No DS gap opened or closed; the tally does not move. This section records one thing: **the finding Gate 85-B put
in section 2ah's deferred list as `I3b` is now covered by a test.** Section 2ah is not edited; this points back to it.

**The guard** is `src/persistence/boundary.ts:73-75` (the loop over `state.transactions` in `referencedImageUrls`). It
keeps the in-memory image registry from revoking an object URL that a ledger row still renders. Its stored-side twin is
`src/persistence/schema.ts:257-259`, already pinned by Gate 85-B's `I3` and `I2s`.

**The test** is `RUNTIME images: a replaced goal image keeps its old ledger rows showing a picture in the same session,
with no reload`, in the new `e2e/persistence-images-runtime.spec.ts`. It uploads a goal image, writes two Top-Ups so two
rows name it, replaces the image, then — with no reload — opens the Transactions tab for the first time and polls
`naturalWidth > 0` on each old row's image. Removing the loop fails it at the image assertion (mutation `M1`, proved;
negative control refused). The same mutation passes Gate 85-B's `I3`, which is the original finding.

**The deferred item in section 2ah that named the ledger-row loop is therefore closed.** Its sentence that "an
assertion-only edit cannot reach either" stays true of an edit to the existing spec; a new test with the extra
navigation step reaches it. **`images.ts` `seen` guard (Gate 85 `P5`) remains untested**, documented, and out of scope:
it needs two overlapping writes.

Decision 5 (the year-less receipt date, F1) remains open with Teku.

Verification: three clean sequential runs of the final tree, 1045 passed / 0 failed each, 308 baselines
byte-identical (digest `735974705ab0ed2947f2afe2f773df2e2047052596b89bedf3111a4df7405cc9`) — details in the Gate 85-C
section of `CLAUDE.md`.

### Nothing was removed from this register at this gate.

## 2aj. Status at MVP Gate 87 (2026-10-17) — the settings screen; DS v2.9.0; one DS gap opened

**THE TALLY MOVES BY ONE: `G50` IS OPENED AND NOTHING IS CLOSED.** **49 entries, 29 closed, 20 open;
the highest number is G50.** Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's
prop half, G19–G23, G28–G33, G44, G48, G49, `MODEL-1`, `UI-3` and `UI-4`. **No MVP-local override was
added for any of them**, and the `G33` workaround class is untouched and still carries its removal
condition.

**The pin moved v2.8.0 -> v2.9.0** (`4806dd7369f65e25818aa7d3edea9883666b53bd`). The DS delta is
`HeaderBg`'s optional avatar button (`onAvatarClick` + `avatarAriaLabel`); both MVP call sites adopt it
(`/` and `/finance`). Measured inert: the batch-3a full run (avatar wired, switch still present) left all
308 baselines byte-identical.

### `G50` — OPENED: no settings row with a trailing control

**WHERE.** `src/settings/SettingsScreen.tsx` (`.mvp-settings__card`, `.mvp-settings__row`). Figma draws
the same shape three times on Onboarding_09 (`1266:14353`, the "Voice Assitance" card
`I1266:14353;892:8550`): a bordered card, a label line, a row of text with a trailing `❖ Toggle`.

**THE PROBLEM.** The DS ships no list row or settings row with a trailing control, so the screen composes
one from layout CSS around DS `Toggle` and `Button` — composition, not a primitive (rule 4), but a shape
the DS should own once a second screen needs it. **Folded in: DS `Toggle` has no visible-label prop.**
Its `<label>` wraps only the input and track, so the row's visible text "Dark mode" is a sibling and
`ariaLabel="Dark mode"` is load-bearing (WCAG 2.5.3, label in name), not decoration.

**DECISION.** Fix put off to the DS backlog round: a settings/list row with a label and a trailing slot,
and a `label` on `Toggle` that names the control from visible text. No MVP-local override.

### Decisions recorded at this gate

- **Decision 5 = 5B (Teku, 14 Oct 2026).** A receipt card shows the printed year on its date when that
  year differs from the year of the month heading it sits under. **Not built here**: it is built in the UI
  integration round. This settles the F1 product question carried since Gate 85-B; the label
  (`ReceiptCard.tsx`, `formatTimestamp(receipt.capturedAt)`) is unchanged at this gate.
- **Decision 6 = A (delegated by Teku, 15 Oct).** No "System" theme option in this gate: a plain Dark mode
  switch, starting Light.
- **Decision 7 = A (delegated by Teku, 15 Oct).** Light/Dark ship now. Onboarding_09's **Standard /
  Dimmed / High Contrast** set (Figma `I1266:14353;892:8440`) is a **registered scope item for the
  onboarding flow**, reconciled when that flow is built.
- **The scalability ruling (review thread, 15 Oct; overturnable).** The user's PREFERENCE and the
  RESOLVED theme are separate concepts in code — `ThemePreference`, one pure `resolveTheme`, a validator
  over an explicit value list (`THEME_PREFERENCES`), stored key `monarch-mvp:theme`, anything invalid
  resolves to Light. A future value is a list entry plus a `resolveTheme` branch, not a rewrite.

### The fourteen technical forks (review thread, 15 Oct; each overturnable)

Confirmed as proposed: (1) focus is not moved on arrival or return; (2) Back returns to the Home or
Finance tab you came from, through history state; (3) the Reset glyph is `refresh`; (6) boot-time storage
events raise notices; (7) `role="alert"` only for "changes aren't being saved" (and the read-only tab);
(8) one notice slot, ordered by severity; (9) the error notice gets a spec, not a baseline; (10) the key
`monarch-mvp:theme`; (11) no profile block; (13) the four-batch build order; (14) `frame-cap.spec.ts`
rewritten (theme switch -> notice host).

Changed by ruling:

- **(4) Reset is disabled, with a one-line reason, in `readonly` AND `memory` mode.** In memory mode the
  database never opened, so a reset would do nothing durable. Caption: existing `type-body-caption`, no
  new token.
- **(5) Overturned: another tab IS told.** After a reset, every other open tab shows a polite notice, "The
  demo data was reset in another tab." Ordinary cross-tab writes stay silent. A reset replaces everything,
  and a silent wholesale change reads as data loss.
- **(12) Overturned: a screen toast and a storage notice NEVER overlap.** They stack: the storage notice
  sits one `--spacing-200` above the screen toast's top edge, both above the nav band and inside the
  viewport. Undesigned work.

`lint:linkage` was RED at the start of this gate (a v2.9.0 DS checkout against a v2.8.0 pin); the re-pin
turned it green before any suite run, as ruled.

### The theme switch's removal moved 240 baselines — 236 inside its rectangle, 4 by re-rasterising a toast

**The old switch, measured on the pre-gate code (`d07667d9`):** `[16, 690, 57.14, 716]` in light (label
"Dark") and `[16, 690, 60.22, 716]` in dark (label "Light"), identical at 375 and 430 and on three routes.
**236 of the 240 changed baselines differ only inside that rectangle** (2 CSS px margin), old against new,
pixel by pixel.

**The other 4 are `finance-holding-fd-toast-{375,430}-{light,dark}`.** 1,939 (375) / 1,993 (430)
differing pixels lie outside the rectangle — every one inside the screen toast's own box, on its text; 0
anywhere else. The old switch was painted OVER that toast; with it gone, Chromium rasterises the toast's
text with LCD subpixel antialiasing where it was greyscale. Stable: the four tests re-run clean against
the new files.

**Ruled 8A by the review thread (17 Oct 2026, overturnable; a thread ruling, not a numbered Teku
decision):** inside the region proof's intent — attributed to the switch's removal, confined to the
toast's own text, stable on re-run.

**Ruled 9A by the review thread (17 Oct 2026, same standing)** after the check 8A ordered came back the
other way. The two existing toasts that never sat under the switch,
`finance-budget-budget-monthly-deleted-*` and `finance-plans-goals-goal-bali-trip-goal-deleted-*`, render
their text GREYSCALE (per-channel blend split 0.003); the new fd-toast and the new `settings-reset-done-*`
notice render LCD (split 0.43–0.46). **Plain page text is LCD** (the `/settings` and
`/finance/holding/fd` header titles, split 0.45–0.47).

**THE MECHANISM IS PER-CONTEXT COMPOSITING, NOT A TRAIT OF THE TOAST.** On `/finance` the shell renders
`.mvp-shell__scrim` (`AppShell.tsx:63`; rule `AppShell.css:124-133`: fixed, bottom 0, 256 px tall so
y 556–812, z-index 1), and the `--above-chrome` toast (`finance.css:496-498`, y 612–652, z-index 3) sits
entirely over it; text composited over another fixed layer comes out greyscale. fd-toast
(`finance.css:467-470`, no nav so no scrim) had only the switch over it. **No toast component, toast CSS
or `ToastMobile` usage changed in this gate** (git diff), and the DS re-pin touched only `HeaderBg`.

So toast text renders two ways depending on what is behind it, and it already did. That is pre-existing,
made visible here, and not a defect this gate introduced; a toast-rendering consistency change would be
its own gate.

**Two errors in Phase A's own first proof passes, recorded.** The first pass doubled the rectangle for
DPR 2, although the baselines are stored at CSS scale (all 240 reported as failing). The second scaled by
image width ÷ viewport width, which is wrong for a page wider than the viewport
(`finance-holding-unit-trust-375-*` is 412 px wide: 2 false failures). The script now compares 1:1.

### Stale items found and NOT fixed (ruled)

- **`vite.config.ts:35`** says the DS `Icon` "imports 106 SVGs". At v2.8.0 and v2.9.0 the registry is
  **109**. Comment only.
- **`/more`'s placeholder copy** (`App.tsx`, `ComingSoon` "Profile, receipts, settings and everything
  else.") still promises settings there. Fixing it would move the `/more` baselines and break this gate's
  attribution.

### Registered for later

- **Route-change focus management, app-wide retrofit.** No drill-down moves focus on arrival or on return
  (measured); Settings matches them. Moving focus on one screen would make the app inconsistent.
- **The theme flash returns silently under a future Content-Security-Policy.** There is none today
  (`netlify.toml`, no `public/_headers`); a `script-src` policy must carry the pre-paint script's hash.
- **Toast text antialiasing depends on the route** (greyscale over the scrim, LCD elsewhere) — above.

### What Phase B must know

Phase B independently re-runs the fixed region proof over all 240 changed baselines and must report 236
confined plus the 4 fd-toast files. The closed list, the mutation plan, the driver and the expected
digest are in `D:\Claude\_handoffs\gate87-phaseA\HANDOVER.md`. The 12 new `settings*` baselines are
untracked until Teku stages them, so arm 1 of the baseline guard fails until then — expected, not a
defect.

### Nothing was removed from this register at this gate.

## 2ak. Status at MVP Gate 88 (2026-10-19) — empty states; one DS gap opened; and the Gate 87 Phase B record

**THE TALLY MOVES BY ONE: `G51` IS OPENED AND NOTHING IS CLOSED.** **50 entries, 29 closed, 21 open;
the highest number is G51.** Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's
prop half, G19–G23, G28–G33, G44, G48, G49, G50, `MODEL-1`, `UI-3` and `UI-4`. **No MVP-local override
was added for any of them**, and the `G33` workaround class is untouched and still carries its removal
condition. No DS re-pin: v2.9.0 throughout.

**What shipped.** Every list the UI can empty now says so. A new MVP-local component, `EmptyState`
(`src/components/EmptyState.tsx` + `.css`), renders on four surfaces from STORED counts: the Receipts tab
(page layout: "No receipts"), the Plans tab's Goals section ("No savings goals"), the Budget tab ("No
budgets", above the DS Add New card) and a goal's Recent Contributions ("No contributions yet"). The
source picker's Receipt library line, which was false at zero receipts, now reads "Your receipt library
is empty." there. One pure function, `listPresence(total, visible)` in `derive.ts`, decides empty versus
no-results from the UNFILTERED count, so `NoResults` renders only for a non-empty list filtered to zero.
Baselines 320 -> 336 (+16 / 0 / 0); tests 1089 -> 1135.

**UNDESIGNED WORK, all of it.** Phase A searched both files and found no empty, zero or first-run state:
the case study `v9MI8jxTaXiJA234Hkanlf` (7 pages, every text node) and the DS `xhA5ARVgSeD3gA41lYDqST`
(41 pages; no empty-state or illustration component). The one drawn affordance used is the DS's own
`card/monthly budget` `State=Add new` (`237:1702`), already shipped as `CardMonthlyBudget state="addNew"`.

### `G51` — OPENED: `DonutChart` has no zero-data rendering

**WHERE.** `src/flows/finance/BudgetDetailScreen.tsx`, the budget drill-down's donut. A budget whose
categories have no spend in its range — reachable by creating one — renders `DonutChart` with zero
segments.

**THE PROBLEM.** Measured at Phase A: the chart draws nothing but its centre figure, "RM 0.00", in an
otherwise empty 200px box. There is no track ring or other zero-data treatment in the DS component, so the
chart reads as broken rather than as "nothing spent". The legend below is not affected: it lists every
category, zero-spend included, so it is never empty.

**DECISION.** A chart, not a list, so it is not an MVP empty state and nothing was built (rule 3). Fix put
off to the DS round: a zero-data rendering for `DonutChart` (for example a neutral track ring). Review
thread fork F6, 18 Oct 2026, overturnable. No MVP-local override.

### `EmptyState` — registered for DS promotion, beside `NoResults`

Both are general patterns the DS lacks: a centred mark, a heading and a line of copy (page layout), and a
two-line text block standing in for a section's rows (section layout). `EmptyState` is a sibling of
`NoResults`, not an extension: one says a list is empty and implies no error, the other says a filter
matched nothing and offers to undo it, and a single component with a `kind` prop would make the
distinction a value someone can pass wrongly. Composition, not a primitive (rule 4): DS `IconObject` and
`Icon` plus a layout box. **Not promoted here** (R88-4); it belongs on the DS round's list with `NoResults`
and the illustration gap.

### `NoResults`' stale comment, corrected

`src/components/NoResults.tsx:12-15` said the empty state was "unreachable today … no persistence to
reset". That was false from Gate 85, when deletes began to persist. Corrected in place, comment only, with
the original words kept: the empty state now has its own component and `listPresence` decides which renders.

### Decision recorded at this gate

- **Decision 10 = A (Teku, 18 Oct 2026).** Reset data stays in Settings only. No empty state offers
  "Restore demo data", and `EmptyState` has no action prop. Recorded reasoning: the empty states are the
  product's real design and will outlive the demo seed; a demo shortcut on four product screens would be
  removal work before launch and a second action where one belongs. Option B (a link to Settings) is
  cheap to add later if testers get stuck.

### Phase A's technical forks (review thread, 18 Oct 2026; each overturnable — NOT Teku decisions)

- **F1** — a new goal's empty contributions are in scope: the list is reachable at zero through Add New
  goal (a created goal starts at RM 0 with no ledger rows).
- **F2** — the Budget tab's text sits above the DS Add New card rather than relying on the card alone.
- **F3, extended** — at zero receipts EVERY control that acts on the list is hidden: the search field, the
  filter button and the chip row. The sort control ("Date added" / "Receipt date") has lived inside the
  filter sheet since Gate 80-B, reachable only through the filter button, so hiding the button hides it.
  **The build added one consequence**: search, filter and sort are `useState` in `ReceiptsTab`, which only
  remounts on a tab switch (`FinanceScreen.tsx:155` mounts tab bodies conditionally), while the last
  receipt is deleted from the viewer on that same tab. So a search term or a facet could survive into the
  empty state invisibly and hide the next receipt. The transition INTO zero now clears search and filter
  (React's adjust-state-while-rendering shape); the sort mode is left, because it orders and never
  excludes. A test pins it.
- **F4** — the empty state is not a live region; each delete's existing `role="status"` toast is the
  announcement, and focus is not moved.
- **F5** — the harness gains an optional `WalkState.store`, and the four new states sit in an appended
  `STORE_STATES` list (never crossed with tabs or overlays).
- **F6** — the zero-spend donut is `G51`, above; nothing built.
- **F7** — `EmptyState` has no action prop (follows from Decision 10 = A).
- **F8, with a constraint** — walk states reach an emptied store through a snapshot written inside the
  IndexedDB upgrade transaction by an init script, built from the app's own `seedState`, `toStored`,
  `SCHEMA_VERSION` and `seedFingerprint`. The database name, version, object stores, record store and
  metadata key are PARSED from `src/persistence/store.ts` (the version is module-private and the stores
  are created inline; the module cannot be imported in Node because it opens a `BroadcastChannel`), so a
  schema bump cannot silently desynchronise the harness. Behaviour specs empty every list through the real
  delete controls and reload.
- **F9** — the copy, with one change: the capture sheet offers "Photo Gallery" (images or PDFs) and
  "Camera", so the Receipts body names all three: "Photograph a receipt or add an image or PDF, and it
  appears here."
- **F10** — the Receipt library's false line is fixed and asserted at zero.
- **F11** — `NoResults.tsx:12-15` comment-only correction, above.

### Open finding, not fixed here: a lighter band below short Finance tabs

On a Finance tab whose content is shorter than the viewport, the content surface stops and a lighter band
of page background shows beneath it, down to the nav. It is pre-existing — visible in the committed
baseline `finance-receipts-applied-375-light` — and it now also shows in the new `finance-receipts-emptied-*`
and `finance-budget-emptied-*` baselines. Not caused or changed by this gate; recorded so it is not read
as an empty-state defect.

### Scratch-copy note: Vite's `fs.allow` and a junctioned `node_modules`

A copy of this repo made with `git archive` and a `node_modules` junction to the real one serves its fonts
through a path Vite's `server.fs.allow` refuses — 16 failures at Phase A until the real `node_modules`
path was added to `fs.allow` in the COPY's config. **That widening is scratch-only and must never be put
into the repo's `vite.config.ts`.**

### The local Figma server's name is per environment

In this environment the MVP project's Claude configuration names the local server at
`http://127.0.0.1:3845/mcp` **`figma-local`**, while the design-system project's configuration names the
same endpoint **`figma-desktop`**. Both earlier records were right for the project they were written in;
neither name is universal. It refused the connection (ECONNREFUSED) at this gate.

### Gate 87 Phase B, recorded here (its repo could not take the record after its runs)

Verified on disk in `D:\Claude\_handoffs\gate87-phaseB\`:

- **The original negative control was refused by `tsc`** (`mut-run1.out`: "SettingsScreen.tsx(74,5):
  error TS1109") — invalid as a control. Its replacement **NC2** (`void 0` in
  `HomepageScreen.openSettings`, `mutations-r2.mjs`) reported **NO PROOF — the test PASSED under
  mutation** (`mut-run2.out`), which is what a valid control must report.
- **S01–S08 and S10–S20 PROVED** (`mut-run1.out`, 19 proved).
- **S09 survived**: skipping `flush(true)` in `resetToSeed` (`store.ts:595`) leaves the single-tab
  outcome unchanged, because the ordinary save path writes the seed anyway (`markPersisted`
  `store.ts:132-134`, `reportState` `:400-411`, the full-write keys `:443`). Its replacement **S09b PROVED
  at `settings.spec.ts:300`** (`mut-run2.out`).
- **F1** first missed its signature at `:252`, then **PROVED at `frame-cap.spec.ts:256`** (the matcher
  line Playwright reports).
- **The cross-tab check**: the ORIGINAL S09 mutation **PROVED against S11's test, failing at
  `settings.spec.ts:337`** ("The demo data was reset in another tab."), so the `reset: true` broadcast is
  covered (`mutations-r3.mjs`, `mut-run3.out`).
- **Three clean runs, 1089 passed each, 41.2 / 39.6 / 43.9 min**, exit 0 (`run1-3.log`, `.exit`).
- **The negative-control standard changed (17 Oct 2026)**: a control must typecheck, run, and leave its
  target test passing; a control refused by `tsc` is invalid.
- **Correction:** Phase A's prompt cited `markPersisted` as `store.ts:132-135`; it is `:132-134` (`:135`
  is blank).

### Nothing was removed from this register at this gate.

## 2al. Status at MVP Gate 89 (2026-10-21) — recategorisation; one gap opened (G52)

**THE TALLY MOVES BY ONE: `G52` IS OPENED AND NOTHING IS CLOSED.** **51 entries, 29 closed, 22 open;
the highest number is G52.** Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's
prop half, G19–G23, G28–G33, G44, G48, G49, G50, G51, `MODEL-1`, `UI-3` and `UI-4`. **No MVP-local override
was added for any of them**, and the `G33` workaround class is untouched and still carries its removal
condition. No DS re-pin: v2.9.0 throughout.

**What shipped.** A purchase's category can change. The transaction detail sheet's Category row is now a
button ("Change category, <label>") with Figma's trailing `chevron_right`; a tap swaps the sheet to a
"Select category" view (back left, close right, a single-select DS `OptionList` of the seven categories, no
footer); a tap on a row writes and returns. `recategoriseTransaction(transactionId, category)` in
`AccountsProvider` is the first writer that UPDATES an existing transaction. Every budget figure follows by
derivation. Transfers and the refund offer no control. No stored-shape change. Baselines 336 -> 356
(+20 / 4 changed / 0 deleted); tests 1135 -> 1188.

**UNDESIGNED WORK.** Phase A enumerated all seven pages of the case study `v9MI8jxTaXiJA234Hkanlf` and the
DS `xhA5ARVgSeD3gA41lYDqST`: nothing draws a category change, a recategorise control or a transaction-category
picker. No DS gap was needed: the picker is `OptionList`.

**Baselines, measured.** Pre-mint 1164 passed / 24 failed (20 missing, 4 pixel diffs on
`finance-transactions-detail-*`), nothing written. Mint reconciled 336 -> 356, 20 / 4 / 0, 332 byte-identical.
The 4 changed files differ only on the Category row's value line: bbox `[258,679,358,692]` at 375,
`[313,679,413,692]` at 430, 850 / 864 px — 4 px wider than Phase A's measurement because the chevron is 20 px
(R89-10), not 16.

### Rulings

- **Decision 11 = A (Teku, 21 Oct 2026).** One recategorisation changes that transaction only. No
  merchant-wide prompt and no rules store.
- **Decision 12 = A (Teku, 21 Oct 2026).** No "edited" marker and no "original" row. No stored-shape change.
- **R89-8 (review thread, 21 Oct).** The provider validates the id and `canRecategorise` against its
  committed ledger and throws THERE, before calling `setTransactions`; the updater is pure, non-throwing and
  idempotent, and returns `current` itself on a no-op. `recategorised()` in `derive.ts` keeps its throw (a
  pure function called outside an updater).
- **R89-9 (review thread).** The Category control's hit area is at least 44 × 44 without moving the value or
  the row: an out-of-flow `::after` at `inset: calc(-1 * var(--brand-scale-250))`, the DS `HeaderBg` avatar's
  shape (DS Gate 86). Measured in the spec at 375 and 430.
- **R89-10 (review thread).** The chevron follows the one Figma already draws on this sheet: the "Add a note"
  field's trailing `chevron_right` (`I1266:14278;1029:9930;128:4680;46:922`), 20 × 20, `icon/subtle/default`
  (#6b7786, sampled from the frame's render). Shipped as `Icon name="chevron_right" size="m"` (20 px) at
  `--mapped-icon-subtle-default` — an existing glyph and an existing token. Phase A's prototype used 16 px.
- **R89-11 (review thread).** Opening a transaction from a budget drill-down row is out of this gate. Not a
  Teku decision and not numbered; a candidate for later (below). The next free Teku decision number is 13.
- **Phase A's ten technical forks** (`gate89-phaseA\PAUSE-REPORT.md` §9) are confirmed, with R89-8 to R89-10
  as amendments. Each is overturnable by Teku.

### The obligation Decision 11 = A leaves

**THE FIRST FLOW THAT CREATES PURCHASES ALSO BUILDS THE MERCHANT-WIDE CHOICE**: after a pick, "Only this
transaction" / "All from this merchant" (past and future). That is the pattern Starling publishes on its own
help pages, and Revolut's help pages reportedly describe the same (Phase A could not fetch them). Today no
writer creates a purchase, so a future-rows rule would have nothing to act on; the model needs no rewrite to
add it (an additive rules collection read by the purchase writer).

### Candidates for later, not decisions

- **Open a transaction from a budget drill-down row** (R89-11). A tester on the budget screen must go to the
  Transactions tab to fix a category. A second entry point would add the detail sheet to the drill-down, new
  walk states and baselines, and a legend that re-sorts under the tester's finger.
- **Promote the two-pane height-holding classes.** `.mvp-goal-views` (Gate 81-C) and `.mvp-txn-detail__views`
  (this gate) are the same mechanism in two components. A shared component for the next picker.

### The two-view sheet — a standard for the next picker

Measured by Phase A and kept here: (1) **switching `contentPadding` per view can SHRINK a held pane** — the
wider pane re-wraps its text onto fewer lines (604 -> 580 px at 375 on this sheet), so the padding stays
`none` in both views and the held pane carries its own side padding; (2) **holding the height does not hold
the scroll position** — the picker is scrolled to its top on open and focus moves to the selected option
without scrolling; on Back or a pick, focus returns to the control. Gate 81-C's goal form does neither and is
not retrofitted here.

### G52 — the detail frames have changed since Gate 49 (opened, deferred)

| | |
|---|---|
| **where** | Figma `1266:14278` (no receipt), `1266:14279` (linked), `1266:14281` (source picker over the sheet) in `v9MI8jxTaXiJA234Hkanlf`; app `TransactionDetailSheet.tsx` |
| **what** | all three frames now draw an **"Add a note"** field with a trailing chevron (`I1266:14278;1029:9930`, `I1266:14279;1033:11475`, `I1266:14281;1033:10905`), where Gate 49 recorded an unconfigured "Placeholder" `Field`; and the date row reads **"Date & Time"** (`I1266:14278;1028:9998`) where the app prints "Date" |
| **decision** | registered, not built. A note is a new stored field (a schema change) and its own subject; the label is a one-word copy change that moves the purchase-detail baselines. Teku's call when to schedule either |

`G52` is an MVP-side divergence from the case-study file, not a DS gap; the number is taken in this register's
sequence because that is where the next gate will look.

### Corrections to the record (insert-only; the earlier text is left as written)

- **The content-padding switch can SHRINK a held pane.** `CLAUDE.md:18007` (Gate 81-C) says padding "is sides
  only and cannot change the height". True for Gate 81-C's form, which has no wrapping text; false in general.
- **Holding the height does not hold the scroll position** (above).
- **`derive.ts:1738` is `budgetAvailable`'s signature and `:1737` its doc comment** — measured at
  `mvp-gate88` and unchanged by this gate. Phase A's pause report said `:1737` / `:1736`, and this gate's
  prompt carried that; both are one line off.
- **Decision 10 was Teku's on 19 Oct**, per the review thread; the Gate 88 commit message, `CLAUDE.md:19273`
  and this register's `2ak` (`:4110`) say 18 Oct. This gate could not verify either date from disk.
- **`Commitment.category` exists and nothing reads it** (`types.ts:1063`; seeded in `commitments.ts`).
- **A `use_figma` return containing non-ASCII text fails** with an SSE JSON parse error (Phase A, three
  times); ASCII-only returns work.

## 2am. Status at MVP Gate 89-B (2026-10-21) — the Category control's focus ring; the Gate 89 Phase B record; Decision 13

**THE TALLY DOES NOT MOVE.** **51 entries, 29 closed, 22 open; the highest number is G52.** Nothing opened,
nothing closed. Still open and still deferred, unchanged: G6, G13, G14, G17's prop half, G19–G23, G28–G33,
G44, G48, G49, G50, G51, G52, `MODEL-1`, `UI-3` and `UI-4`. **No MVP-local override was added for any of
them**, and the `G33` workaround class is untouched and still carries its removal condition. No DS re-pin:
v2.9.0 throughout. Baselines 356 -> 356 (0 / 0 / 0); tests 1188 -> 1192.

### Gate 89 Phase B — verification record (21 Oct 2026)

- The mutation set ran at Phase B: **NC refused (type-valid, inert, B1 passed under it) and 16 of 16 proofs
  proved**, each one test, each failing at its stated landing line (`recategorise.spec.ts` `:66 :76 :84 :91
  :115 :203 :215 :240 :248 :271`, the `near` helper `:193` via call lines `:320 / :330`, and `:378 :388`), each
  restored SHA-identical and re-passing. Driver: the Gate 88 build's `mutate.mjs`, unchanged (sha256
  `af6d4b4c…0593c73`).
- The 4 changed `finance-transactions-detail-*` baselines differ from HEAD in **850 / 864 / 850 / 864 pixels**,
  bbox `[258, 679, 358, 692]` (375) and `[313, 679, 413, 692]` (430) — the Category row's value line and
  chevron, nothing else.
- All 24 added or changed baselines were opened and read; the dark `Select category` rows paint black (the
  known DS `OptionList` behaviour, DS round, ruling 1A).
- Three clean runs of the staged tree: **1188 passed / 0 failed / 0 flaky** each, npm exit 0, 51.7 / 46.8 /
  45.3 min, 356 baselines, digest `1f5dece49f9ca4873adee4f0410a4fc2745e52c5d4a777bae74c7cadb32b5123`
  (filesystem form = the index form), sweep line `26 + 7 + 49 + 7 = 89`, 0 `writing actual`.
- **Correction (supersedes `2al`'s statement that Revolut's pages could not be read):** the review thread read
  Revolut's recategorisation flow from `help.revolut.com`'s own page text through search on 21 Oct (a direct
  fetch is refused with 403). The flow it reads: tap the current category, pick, then choose **"All from this
  merchant"** (past and future) or **"Only this transaction"** — the same shape as the Decision 11 = A
  obligation. Carried as the review thread's; not re-checked from disk by Phase B or by this gate.
- **A note for anyone re-running Gate 89's set:** its B7 needle (`      categoryControl.current?.focus()`) no
  longer exists after Gate 89-B — the focus-return line now passes an option. Gate 89's set is closed and was
  not edited; a re-run would report B7 as a needle problem, not a regression.

### Decision 13 = A — the year on dates is the next gate

**Decision 13 = A (Teku, 21 Oct 2026, taking the review thread's recommendation, "Decision follow yours").**
The "dates show no year" fix — 2C, 5B, plus the year on a budget's date range when it is not the current year
— is brought forward as **the next gate after 89-B, before Flow 4**.

**The walk finding behind it.** A tester recategorised `txn-ifruits-0912` (12 Sept 2026) and saw no budget
move: both budgets cover 30 Aug – 20 Sept **2025**, and neither the detail sheet ("12 Sept, 16:13") nor the
budget screens print a year, so nothing on screen says the row falls outside both ranges.

### This gate's rulings (review thread, 21 Oct; each overturnable by Teku)

- **R89B-1 One look.** The control's focus indicator is the DS close control's ring: `outline:
  var(--brand-scale-50) solid var(--mapped-border-primary-default)`, `outline-offset: var(--brand-scale-50)`,
  8px corner (`--brand-scale-200`), tokens only, on `:focus-visible`. **It follows the visible box**, not the
  44px hit area — the close control's ring follows its own box, and a hit-area ring would cross the row edges.
  No DS change was needed.
- **R89B-2 No ring after a tap or click; always one for the keyboard.** After a pointer pick the returned
  focus is `focus({ focusVisible: false })`, decided from the pick's own click (`event.detail > 0`, captured on
  the picker pane); a keyboard pick and Back keep the heuristic. Support (MDN BCD, read 21 Oct 2026): Chrome
  145, Safari 18.4, Firefox 104 — no stop. WebKit was not measured here.
- **R89B-3 Scope.** No DS, token, asset, seed or persistence edit; no other control's focus styling.

### Findings

- **The black square was the user-agent ring.** No author `:focus-visible` rule existed on the control, so
  Chromium's `outline: auto 1px` (computed rgb(16, 16, 16)) painted.
- **A pointer-only pick never rang in Chromium.** Measured in Chromium 151 headless and Chrome 152 (the
  in-app browser, live site): mouse and touch picks left `:focus-visible` false. It rang when the option was
  keyboard-focused and THEN clicked or tapped — the click does not move focus, `:focus-visible` survives on the
  option, and the heuristic carries it through the script focus. Teku's exact sequence is not established.
- **No DS-round item from R89B-2.** The DS close control after a click or tap open is focused WITHOUT a ring
  (measured), and rings after an Enter open, which is correct. The back control likewise.
- **TypeScript 5.8's DOM lib does not declare `FocusOptions.focusVisible`.** Typed locally at the one call.

### Nothing was removed from this register at this gate.

## 2an. Status at MVP Gate 90 (2026-10-23) — years on dates; one gap opened (G53); the Gate 89-B Phase B record

**THE TALLY MOVES BY ONE: `G53` IS OPENED AND NOTHING IS CLOSED.** **52 entries, 29 closed, 23 open; the
highest number is G53.** Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop half,
G19–G23, G28–G33, G44, G48, G49, G50, G51, G52, `MODEL-1` and `UI-3`. **No MVP-local override was added for any
of them**, and the `G33` workaround class is untouched and still carries its removal condition. No DS re-pin:
v2.9.0 throughout. Baselines 356 -> 360 (4 added, 152 changed, 0 deleted); tests 1192 -> 1219 in 45 files;
\|WALK\| 89 -> 90 (`26 + 7 + 49 + 8`).

**What shipped.** A date shows its year when it is not the year it is read against. The Transactions ledger
groups under month headings that carry the year ("September 2025"); a row under a heading prints no year. A
date with no heading reads against this calendar year. The receipt card and the detail sheet's linked-receipt
head print the printed day with its year and no time ("13 Sept 2025"). `format.ts` is now the one module that
turns a date into a string. No stored shape, seed, writer, token, asset or persistence code changed.

### Gate 89-B Phase B — verification record (22 Oct 2026), verbatim from its report §5

> **Gate 89-B Phase B (22 Oct 2026).** Premises re-derived against the staged snapshot: 5 staged, 0 added, 0 unstaged, 0 PNGs; baselines 356, digest `1f5dece49f9ca4873adee4f0410a4fc2745e52c5d4a777bae74c7cadb32b5123` in both forms. Mutation proofs: NC refused (inert `detail >= 1`, K1 passes) as required; K1, K2 (mouse), K2 (touch) and K3 each PROVED, failing at the stated matcher lines 463 / 473 / 495 / 511 with their stated messages. Three sequential clean runs of the staged tree: 1192 passed / 0 failed / 0 flaky each, npm exit 0, 44.7 / 44.1 / 45.3 min, 0 `writing actual`, 356 PNGs byte-stable, sweep `26 + 7 + 49 + 7 = 89`. The `section-headers` mount-timing flake did not occur. No finding.

### Teku's decisions (23 Oct 2026)

- **Decision 14B (Teku, 23 Oct 2026, taking the review thread's recommendation).** A date shows its year only
  when the year differs from the reference year: under a month heading, the heading's year; anywhere else,
  `TODAY.getFullYear()` passed in by the caller. No formatter reads a clock.
- **Decision 15A (Teku, 23 Oct 2026, taking the review thread's recommendation).** The receipt card's date
  follows Figma: day, month and year always, no time — `13 Sept 2025` — whichever heading it sits under
  (`Item/receipts` `1266:14286`; `I1266:14283;1043:10245;1043:10041`). The card's nested transaction row keeps
  the 14B rule with the heading's year, as Figma draws it (`15 Sept, 22:03`).
- **Ruling 5B is retired** — superseded by Teku's 15A. It printed the card's year only when it differed from
  the heading's year (the review thread, on Teku's delegation, 14 Oct).
- **Decision 16B (Teku, 23 Oct 2026, taking the review thread's recommendation).** No "Today" / "Yesterday"
  headings; month headings only. Recorded as a question for Flow 4.
- **Decision 17A (Teku, 23 Oct 2026, taking the review thread's recommendation).** Teku confirms as his
  overrides of drawn formats: (1) the detail sheet's Date value; (2) the budget card period and the
  drill-down Duration; (3) the budget drill-down's rows; (4) the goal's contribution rows; (5) the receipt
  viewer's linked transaction row; (6) the Transactions month headings (undrawn); (7) the Receipts month
  headings' year (drawn as "January"). Figma is not edited.

### Rulings by the review thread for the build (23 Oct; each overturnable by Teku)

- **R90R-1 Surface count: 18.** Re-derived from the build: the callers whose printed date can change are the
  ledger rows, the Homepage strip, the detail sheet's two Date rows and its receipt head, the holding
  drill-down rows, the budget card period, the Duration row, the budget drill-down rows, the contribution rows,
  the commitment rows, the receipt card's date and its nested row, the receipt viewer's Date row and nested row,
  the link picker's context line and its "Suggested" rows, and the source picker's library cards — 18. One more
  caller was changed and cannot change its output: the link picker's month rows read against their heading's
  year, which is their own. Phase A's report said both 14 and 18; 18 is right.
- **R90R-2 The detail sheet's linked-receipt head follows Figma like 15A** (`15 Sept 2025`,
  `I1266:14279;1046:11195`), through the same always-year formatter as the card. It follows Teku's drawing, so
  it is not an override. Phase A's design (with a time) is superseded here.
- **R90R-3 The always-year formatter is `formatDayMonthYear`**, moved into `format.ts`; no second one was made.
  A receipt whose printed date was NOT read keeps what the card printed before (its capture moment with the
  time, `15 Aug, 09:41` in the harness), so `capture-time.spec.ts` is unchanged. Both surfaces call one chooser,
  `formatReceiptDate`.
- **R90R-4 G53 opened** (below).
- **R90R-5 Findings recorded, not fixed:** F-3, F-4 and F-6 (below).
- **R90R-6 "UI-5" recorded by description** (below).
- **R90R-7 Drawn surfaces that follow 14B without a separate confirmation:** the Homepage strip (drawn
  `15 Sept, 22:03`), the commitment rows (`next on 1 Oct`) and the receipt card's nested row — **follow Teku's
  14B; flagged to Teku 23 Oct, not separately confirmed.** None changes a pixel on today's seed (the Homepage's
  two rows and every commitment date are 2026; a nested row sits under its own year's heading). They are not
  part of Teku's 17A.
- **R90R-8 Corrections from Phase A's §11, taken as disk says** (below).

### The technical forks (Phase A; rulings by the review thread, each overturnable by Teku)

| # | fork | ruling |
|---|---|---|
| F1 | the "current year" for a date with no heading | `TODAY.getFullYear()`, passed in; not `ledgerNow()` (the newest row, which moves) |
| F2 | under a heading | the heading's year — one predicate covers every case |
| F3 | sticky headings | no |
| F4 | heading spacing | heading -> rows 16; months 8 + 16 apart; rows keep 28 |
| F5 | one module | `format.ts` owns every date string; `today.ts` keeps the clock and arithmetic; `derive.ts`'s label functions stay as one-line callers |
| F6 | period format | `30 Aug - 20 Sept 2025` — Figma's spaced hyphen, a shared year once at the end; different years on each end |
| F7 | holding drill-down | no month headings there; the heading-less rule |
| F8 | the Receipts "No receipt date" group | reference = `TODAY` year |
| F9 | `sept()` correction | kept (ICU 78 already writes "Sept"; Chromium's ICU not measured) |
| F10 | the "Date & Time" label (G52) | not changed here — the value changes, the label stays G52's |
| F11 | accessible names | follow the visible text; no extra `aria-label` |
| F12 | markup | a `section` per month holding a `ul.mvp-transactions__list`, so every existing `> li` selector stays valid; `padding: 0` on the list is load-bearing |

### G53 — a receipt with no printed time still paints "00:00" (opened, deferred)

| | |
|---|---|
| **where** | `formatTimestamp(receipt.capturedAt, …)` at the receipt viewer's Date row (`ReceiptViewer.tsx`, the details block) and the link picker's context line (`TransactionPicker.tsx`); also the receipt card and the detail sheet's receipt head for a receipt whose DATE was not read (R90R-3), which print the capture moment |
| **what** | where the paper printed a date and no time, `capturedAt` stores `T00:00:00` and these callers print `00:00`, a time nobody read. The card and the head no longer do for a read date (15A, R90R-2) |
| **decision** | registered, not fixed. Time formats are out of this gate's scope (R90-2). Telling "midnight" from "no time" needs a stored fact the record does not carry |

`G53` is an MVP-side item, not a DS gap; the number is taken in this register's sequence on the `G52`
precedent, because that is where the next gate will look.

### "UI-5" — recorded by description, not opened

The review thread's label for **the amount slider's value bubble clipping at the left edge in
`TransactionFilterSheet`**. It had no entry on disk (Phase A: 0 matches). **By this register's own convention a
`UI-n` label is a deferred item, not a G entry** (the `UI-1` precedent at 2r, repeated for `UI-4`): it names an
MVP-side layout item and moves no tally. Its cause (the DS `RangeSlider`'s bubble or the sheet's container) is
not established, so it is not classified further here. **A UI-integration-round item.**

### Findings, recorded and not fixed

- **F-3 — "This Month" means the newest row's month** (ruling 4A): September 2026 by `ledgerNow`, so on a phone
  in October 2026 the chip returns September rows, now visible beside a "September 2026" heading.
- **F-4 — the commitment due dates are already past on a real phone.** The seed's `nextDueOn` dates are
  1–7 Oct 2026 (`commitments.ts`); on 23 Oct 2026 the Plans tab still says "next on 01 Oct". Seed; the harness
  (15 Aug 2026) cannot see it.
- **F-6 — "left to pay by 31 July"** is transcribed seed copy (`insights.ts`), with no year, and past under the
  harness clock.
- **The seed has no Aeon Big row in September 2026.** Phase A's B2 described a search for "Aeon Big" showing rows
  under both "September 2026" and "September 2025"; disk has Aeon Big from September 2025 to August 2026 only.
  The two same-day rows a year apart are Netflix (05 Sept 2025 09:15 and 05 Sept 2026 09:20, RM 54.90 both);
  `dates.spec.ts` B2 uses Netflix.
- **`format.ts` and `today.ts` said en-GB writes "Sep".** ICU 78 (Node 24.17) already writes "Sept"; the
  correction is kept as a no-op there (F9).

### Corrections to the record (insert-only; earlier text is left as written)

- **The ledger rows are rendered at `TransactionsLedger.tsx:437`**, not `:429` (Phase A, measured at
  `mvp-gate89b`; now inside the month sections).
- **The harness clock is `PINNED_NOW` at `e2e/harness.ts:729`, set at `:3222`** at `mvp-gate89b` (`:685` was
  inside the `WalkState` type and `:2874` the console listener). Line numbers move: re-derive.
- **Date formatters lived in THREE files**, not one: `format.ts`, `today.ts` and `derive.ts` (`monthLabel`).
  Since Gate 90, one: `format.ts`.
- **`groupTransactionsByMonth`'s comment said not to group the ledger** ("would move four committed
  baselines"). Ruling 2C superseded it; it moved 56 (the 14 Transactions states × 4), and the comment is
  corrected in place.
- **Phase A's rewrite list was measured on its 14B copy, not on the 14B + 15A copy**, and the copy did not do
  the module moves; two more specs break under them and were rewritten: `goal-detail.spec.ts` (imported
  `formatDayMonth` from `today.ts`) and `plans.spec.ts` (`commitmentDueLabel` gained a reference year).
- **`UI-4` is closed, not open.** `2al` and `2am` list it among the items "still open and still deferred"; its
  own entry is headed "UI-4 — CLOSED at Gate 80-C". This section's list leaves it out for that reason.
- **Decision 13's own text (2am) already gave the budget half of 14B** ("the year on a budget's date range
  when it is not the current year").

### Nothing was removed from this register at this gate.

## 2ao. Status at MVP Gate 92 (2026-10-27, re-pinned 2026-10-28) — the Transfer sheet and the recipient picker; DS v2.11.1; G54–G57 and G59 entered closed; G58 opened

**THE TALLY MOVES BY SIX: G54–G57 AND G59 ARE ENTERED CLOSED AND G58 IS OPENED.** **58 entries, 34 closed, 24
open; the highest number is G59.** Derived from §2an's 52 / 29 / 23: the DS Gate 91 record below closes G54, G55,
G56 and G57 in the DS, and this register had never listed them (they existed only in the DS records), so they
enter here for the first time, already closed (+4 entries, +4 closed); G58 opens (+1 entry, +1 open); G59 was
raised by this gate's build and closed by DS v2.11.0 before the gate was committed, so it enters closed (+1
entry, +1 closed). 52 + 6 = 58; 29 + 5 = 34; 23 + 1 = 24. Still
open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop half, G19–G23, G28–G33, G44, G48,
G49, G50, G51, G52, G53, `MODEL-1` and `UI-3`. **No MVP-local override was added for any of them**, and the
`G33` workaround class is untouched and still carries its removal condition. **Next free: section `2ap`, gap
`G60`; next free Teku decision 26.**

**The gate ships on DS `v2.11.1`** (`c644746ccebc899f19fb10e5b4ba6d6a5393e17a`, tag object
`52b4504231fcd7577b5d592a51359e0c82d767a0`), re-pinned by name on 28 Oct 2026 before the commit (Decision 25 =
C). The build first pinned v2.10.0, as the paragraph below records; v2.11.0 (`926b9936…`) fixed the bar and
v2.11.1 is its documentation-only patch. The re-pin moved exactly the 12 `/transfer` captures and no other
baseline; the "Recipients" item is marked `width: 'hug'` (`src/shell/navItems.ts`, R92-21). Tests 1259 -> 1260
(B12, R92-22). The DS record is below.

The pin moved `v2.9.0` -> **`v2.10.0`** (`49550d56a8837078f31bc62a512abcaf60aa382f`, tag object
`79e9298d589b32e9d5bf2596b4b74d56d87346f5`); the re-pin alone moved no baseline (checkpoint run: 1219 passed / 0 failed, 47.3 min, npm exit 0, 0 `writing actual`, 360 PNGs at digest `bc1a1c07…5c37114`). Baselines 360 ->
372 (12 added, 4 changed, 0 deleted); tests 1219 -> 1259 in 46 files (1260 after the re-pin's B12); \|WALK\| 90 -> 93 (`26 + 8 + 51 + 8`).

**What shipped.** The bottom bar's Transfer item opens a "Transfer" bottom sheet (Receive, Send) over the screen
the user is on, with no route change. Send opens the recipient picker at `/transfer` (Figma `1266:14391`): a
"Send" header with Back, Bank / Crypto tabs, a search field, "Recent recipients" (five rows, constant data),
"New recipient", and the bottom bar repurposed to Recipients / Scan QR (the drawn hug pill, both labels on one
line, "Recipients" hugging its label). Receive, Add money, Add crypto, a
recipient row, New recipient and Scan QR each say "Coming soon.". The Crypto tab shows `ComingSoon`. A balance
card's Send opens the picker directly. No stored shape, seed, writer or persistence code changed; the recipients
are a constant outside the seed fingerprint, so this gate resets no tester's data.

### Gate 90 Phase B — verification record (24 Oct 2026), verbatim from its report §5

> **Gate 90 Phase B (24 Oct 2026).** Premises re-derived against the staged snapshot: HEAD `50570e93f594bf779a4d390d19f8f165987ac387`, 189 staged, 5 added, 156 PNGs, 0 unstaged, 0 untracked; baselines 360, digest `bc1a1c07bc7c23c80291fa7afcda3a943700a54ffaee5ccffb23a40853c37114` in both forms; 1219 tests in 45 files; DS v2.9.0. Mutation proofs: NC refused (inert `|| false` on `showsYear`, N1 passes) as required; M1–M14 each PROVED, failing at the stated matcher lines 201 / 242 / 201 / 303 / 144 / 146 / 241 / 160 / 225 / 381 / 338 / 134 / 302 / 387, every file restored SHA-identical. PNG review: 152 changed (96 same-height, 56 tall, +396 px) decoded against `HEAD`, 4 added opened; every band is a date line, an inserted month heading, fixed chrome or a re-raster; no content change. Three sequential clean runs of the staged tree: 1219 passed / 0 failed / 0 flaky each, npm exit 0, 49.0 / 50.7 / 51.0 min, 0 `writing actual`, 360 PNGs byte-stable, sweep `26 + 7 + 49 + 8 = 90`. The `section-headers` mount-timing flake did not occur. No finding against the build; one process finding by Phase B (the first launch of the runs was reported as in progress without evidence that it had started).

### DS Gate 91 (v2.10.0) — record, verbatim from the DS Phase B report §6, with the Phase B2 §5 addendum applied

**One word in the Phase B record is changed, as the addendum requires: its "974 tests in 72 files" reads "975
tests in 72 files" below.** The addendum follows it verbatim. Sources: `gate91-ds-phaseB\PHASE-B-REPORT.md` §6
and `gate91-ds-phaseB2\PHASE-B2-REPORT.md` §5 (hand-over directories, outside both repos).

> **Gate 91 (DS v2.10.0) — shipped.** DS v2.10.0 adds `FormField`, `FieldMessage`, `TransferAmount`, `SelectWalletAccount.leadingSlot`, and the glyphs `people` and `qr_code_scanner`. It is a minor release and every change is additive. Verified in the DS at Phase B: 975 tests in 72 files, three identical clean runs, 195 mutation proofs.
>
> **Closed in the DS.** G54: `SelectWalletAccount.leadingSlot`, a 40px decorative slot before the name stack. G55: `TransferAmount`, all four Figma variants, rows derived from the item count. G56: `people` and `qr_code_scanner`, Material Round package imports (icon registry 109 to 111). G57: `FieldMessage` plus `FormField`, field messages as part of the form row.
>
> **Rulings applied.** R91D-1 (one minor release). R91D-2 (all four `TransferAmount` variants). R91D-4 (Material Round package glyphs only). R91D-5 (nothing beyond the closed list). R91D-6 (token colours only from Teku's Figma bindings). R91D-7 (messages belong to the form row; one wrapper holding a label, one control and an error and/or helper line). R91D-8 (no existing default render changes: 82 render paths of `Field`, `SelectTransfer` and `SelectWalletAccount` are pinned to their v2.9.0 markup). There is no R91D-3.
>
> **The review thread accepted the build's departures.** (1) The label names the control through `aria-labelledby`, not `<label for>`, because `Label` renders a `<div>`; the wallet button is named by the wrapper label followed by its own existing name. (2) There is no consumer `aria-describedby` prop to merge, because none of the three controls accepts one. (3) The dark error contrast measured 5.77:1 on black and 4.16:1 on `#262626`; the carried 3.81:1 figure is retired.
>
> **Findings for the DS round, recorded and not fixed.** (a) Clicking a `FormField` label does not focus a text input; this needs a native-label mode on `Label`. (b) A compact `Field` inside a `FormField` has no accessible name, because the compact branch has no input to wire. (c) `Avatar` is a `<div>`, so a leading avatar puts a `<div>` inside the wallet trigger `<button>`. (d) The DS Figma `Input` draws two labels by default (its default control is a labelled `Field`), while the case study hides the inner one. (e) The `TransferAmount` separator carries two foreign Figma bindings (fill `Neutral02`, text style `Mcfont/Caption/2`). (f) The 4px row gap in `TransferAmount` is unbound in Figma. (g) `Frame 445`, a hidden `TransferAmount` inside `Input` Type=Transfer, is not built. Phase B added: (h) the axe test for a `Field` with no messages cannot detect a lost wrapper label while the input has a placeholder; (i) a helper id colliding with the error id inside one `FormField` has no test; (j) `FieldMessage.css` still carries a comment citing the retired 3.81:1 figure; (k) the Gate 91 CLAUDE.md section says `Icon.test.tsx` gained two imports and it gained three.

> **Gate 91 (DS v2.10.0) — Phase B2 addendum, replacing findings (h) and (i) and closing (j) and (k).** Verified in the DS after the fix pass: **975 tests in 72 files**, three identical clean runs, no change to any shipped byte.
>
> **(h), restated.** The axe test for a `Field` with no messages cannot detect a lost wrapper label while the input has a placeholder, because axe accepts the placeholder as a name. **This is not a gap in the suite.** With the wrapper's `aria-labelledby` pointed at a missing id, the whole `Field.formField.test.tsx` fails 11 of 40 tests, the first at line 78 (`is named by the wrapper label, which is in the name in full`). A lost wrapper label is caught. No test was added.
>
> **(i), closed.** A helper id colliding with the error id inside one `FormField` was untested; the whole `FormField.test.tsx` passed 22 of 22 under that mutation. The test `gives the error line and the helper line distinct ids within one FormField` was added. It fails at line 145 when the ids collide and at line 146 when the error id is listed twice in `aria-describedby`; the whole-file run of that mutation now fails exactly that test.
>
> **(j), fixed before the commit.** `FieldMessage.css` no longer cites 3.81:1 as the current figure. It records 5.77:1 on black and 4.16:1 on `#262626`, and names 3.81:1 only as the retired Gate 26 figure.
>
> **(k), fixed before the commit.** The Gate 91 CLAUDE.md section now says `Icon.test.tsx` gained three imports (`readFileSync`, `resolve`, `ICONS`).
>
> **Mutation total.** 195 planned mutations at Phase B: 193 proved at their planned lines, 2 survived as weak mutations (M037, M143), each killed by a second type-valid mutation (S037, S143). Phase B2 added A1 and A2 (both proved), re-ran M037 and M143 against their whole files (both killed), and ran the negative control (NO PROOF, as required). That is **197 proving mutations** (193 + S037 + S143 + A1 + A2), all restored byte for byte.

### Teku's decisions — numbered as the files on disk number them

The review thread renumbered in conversation; Gate 92 Phase A's pause report §9.1 was right about the files.
On disk (`gate91-phaseA\PAUSE-REPORT.md`) Decision 20 is the From account picker, 21 Today / Yesterday, 22
whether a send to a business is spending, 23 Main's account number. Recorded here in that numbering:

- **Decision 18A (Teku's own words, 24 Oct 2026).** The bottom bar's Transfer item opens the "Transfer" sheet
  with Receive and Send. Built at this gate.
- **Decision 19B (Teku, 24 Oct 2026, taking the review thread's recommendation).** A confirmation step, then a
  "Transfer successful" page. Gate 93's.
- **Decision 22A (Teku, 24 Oct 2026, taking the review thread's recommendation).** A send to a business is a
  purchase; to a person, a transfer. Gate 93's; it brings Gate 94. **The Gate 92 Phase A prompt and the
  conversation called this "20A"; it is Decision 22.** `Recipient.kind` (`person` / `business`) is in the model
  now for Gate 93 to read.
- **Decision 20 (the From picker) and Decision 23 (Main's account number) were not put to Teku.** The review
  thread ruled them on his behalf, overturnable: the From picker follows Figma's drawn dropdown; Main's number
  is the drawn `6235474597` everywhere (Main's drill-down shows `•••• 4597`), Joint keeps `•••• 3160`. Both are
  Gate 93's to build.
- **Decision 21 (Today / Yesterday)** is held for Gate 93, to be ruled by the review thread with research under
  Teku's standing instruction of 24 Oct.
- **Decision 24A (Teku's own words, 26 Oct 2026: he generated the three photos with AI).** The recipient photos
  ship.
- **Decision 25 = C (Teku, 27 Oct 2026).** Fix the repurposed bar in the DS first, then re-pin: DS v2.11.0
  makes bar labels never wrap and adds a per-item `width: 'hug'`; the MVP pins v2.11.1 and marks "Recipients"
  `width: 'hug'`. (Phase A had used the number 25 for a `fill` proposal, withdrawn under R92-11 before it was
  put to Teku; this is the decision Teku actually made under that number.) **The next free Teku decision number
  is 26.**

### Rulings by the review thread (each overturnable by Teku)

R92-1 to R92-10 are quoted from the Gate 92 Phase A prompt. **Their text was on no file before this gate**:
Phase A's `DESIGN.md` and `PAUSE-REPORT.md` cite them by number only. The build recovered them from that
session's transcript (`bc06a444-1c4d-475a-96b4-6ead2c3fcd5b.jsonl`) and saved them as
`gate92-build\R92-1-to-10.txt`.

- **R92-1** The Transfer bar item is an action, not a destination (the 18A research: Material's navigation bar is for destinations; YouTube's create button is the known precedent for a bar item opening a sheet). It is never shown as selected; it opens the sheet over whatever screen is showing without a route change; closing the sheet returns to that screen with focus on the Transfer item; the active tab stays selected underneath. Give it the semantics of a button that opens a dialog.
- **R92-2** The sheet's title is centred by the DS `OverlayHeader` (Teku's shared-header standard), though Figma draws it left.
- **R92-3** The balance card's Send goes straight to the recipient picker (`/transfer`), skipping the sheet.
- **R92-4** Undrawn actions get a "Coming soon." toast, by the scope rule: Receive, Add money, Scan QR, + New recipient (until Flow 6), and a recipient tap (until Gate 93). The Crypto tab shows the existing `ComingSoon` panel until Flow 5.
- **R92-5** Recipients are a constant `src/data/recipients.ts` (Gate 91 Phase A's F1), outside the seed fingerprint, not stored; Figma's order; fictional account numbers as drawn.
- **R92-6** Recipient photos are exported from Teku's Figma (F11) and drawn through the existing `image` mark. Rachum Greene's seeded ledger rows keep their initials (F12; no seed edit).
- **R92-7** The picker's search filters by name, account number or bank code; no match shows `NoResults` through `listPresence`.
- **R92-8** `/transfer` uses the repurposed bottom bar (Recipients selected / Scan QR) and no FAB; `AppShell` learns to render `nav: 'repurposed'` (the type exists, nothing renders it [reported]).
- **R92-9** Everything else in Gate 91 Phase A's F1–F15 that bears on this gate stands.
- **R92-10** Scope (R92-10). In: the re-pin to v2.10.0 by name; the sheet; the bar action; the picker screen, its tabs, search, no-results, repurposed bar; `RECIPIENTS`; recipient images; the toasts; harness states; documentation. Out: the amount screen, From/To pickers, `FormField` use, `sendMoney`, schema changes, the confirmation and success screens, the account-number ruling (Gate 93), Today/Yesterday (ruled at Gate 93), merchant-wide recategorisation (Gate 94), the harness clock, the seed, every earlier flow's retrofit.
- **R92-11 (as amended by R92-21) The repurposed bar is the drawn hug pill** (`barWidth="hug"`), not `fill`,
  **with "Recipients" `width: 'hug'`.** Overriding a drawn design is Teku's call, and following it is the
  default. On DS v2.11.1 it renders **191.672** wide where Figma draws 190 (the approved 62 -> 64 item rounding),
  with both labels on one line (**G59**, closed). Phase A minted `fill`; the build minted `hug`; the re-pin
  re-minted the 12 `/transfer` captures. The file counts did not change.
- **R92-12 The capture strip is trimmed from the photos.** Each is the largest centred square that excludes the
  strip: side = source height minus the strip, centred horizontally, starting below the strip; JPEG q0.9.
  Measured by the build (`gate92-build\photos\export.cjs`): Rachum's strip is 6 rows and Perry's 2 (mean
  luminance 33, then 116 and 232); Fiona has none. Results: `rachum-greene.jpg` 532×532, 52,010 bytes;
  `perry-matthew.jpg` 584×584, 44,521 bytes (centring 35.5, so x=35); `fiona-hammock.jpg` 446×446, 35,441 bytes,
  byte-identical to Phase A's export. 131,972 bytes together; baseline JPEG, no EXIF. Each was read at 40 and 80 px
  with no line along the top.
- **R92-13 (fork X1)** Ship without `aria-haspopup` / `aria-expanded`; register **G58**. Do not patch the DS's
  DOM from the MVP.
- **R92-14** Forks X2–X13 are accepted as Phase A proposed them (below), with X5 recorded as a finding.
- **R92-15 DS-owned size differences are findings, not overrides:** rows 44 (Figma 48), the heading 16 (20), the
  field 46 (44), the button 50 (48), the sheet panel 333 (313) with cards 94 (92). No MVP override.
- **R92-16** The mutation negative control must typecheck, run, leave its target passing and report NO PROOF.
  Phase A's D8 proposed a syntax error that fails to typecheck; that is refused by the project standard. Phase
  B's plan uses a type-valid inert edit instead (`gate92-build\MUTATION-PLAN.md`).
- **R92-17** The build prompt's pre-mint "plus arm 1" was wrong: arm 1 is green until a new PNG exists on disk.
  Accepted.
- **R92-18** M16 (a typo in the image directory) lands in the harness's `settleImages` (`e2e/harness.ts`), a
  valid proof at its planned point. B8's own image poll is recorded as a redundant guard no mutation can isolate.
  **Corrected by R92-25: that was wrong on this tree.**
- **R92-19** Add M21 for B7's "Add crypto" half (`HomepageCrypto.tsx`), failing at B7's Add-crypto matcher.
- **R92-20** Accepted as built: R92-1 to R92-10 recovered from the Phase A transcript; Perry's crop at x = 35;
  npm writing `package.json` and the lock with LF; the third `npm audit` high is a hygiene-round item.
- **R92-21** R92-11 now reads: the repurposed bar is the drawn hug pill, with "Recipients" `width: 'hug'`; DS
  v2.11.1 renders it 191.672 wide (Figma 190) with both labels on one line. **G59 enters this register CLOSED**
  (addressed by DS v2.11.0, shipped in v2.11.1), not open.
- **R92-22** One new test, `e2e/transfer.spec.ts` **B12**: on `/transfer` the bar's "Recipients" and "Scan QR"
  labels each render on one line, and the "Recipients" item is at least 10 px wider than "Scan QR" and within
  1 px of the DS-reported 79.672 (`getBoundingClientRect`, polled). Its mutation, **M22**, removes `width:
  'hug'` and must fail at the width matcher.
- **R92-23** Everything else in Gate 92 stands (R92-1 to R92-16, the forks, the scope).
- **R92-24** (Phase B's M8 survivor, 28 Oct 2026) B2 checked that focus *arrives* on the bar's Transfer item after each
  close, never that it *stays*. It is strengthened without changing its title or the 17-test count: a `focusout`
  listener on the item once the sheet holds focus, the item focused after the close, a 400 ms observation window
  (an absence of an event can only be observed over a bounded window; it is not a tolerance), then 0 recorded losses and
  the item still focused. Sanity-checked at the fix: with the plan's M8 (50 ms deferred blur) and M8b (250 ms) applied,
  B2 fails at the count assertion (`Expected: 0` / `Received: 1`); restored byte for byte, it passes.
- **R92-25** R92-18 is corrected. A wrong image directory on `/transfer` (M16) is caught by B8's own `naturalWidth`
  poll (spec line 138 in the staged spec), not by the harness's `settleImages`; B8's poll is load-bearing, not
  redundant. **Why `settleImages` let a 404 image through is NOT established** (Phase B suspected it ran before the
  picker's images mounted; not investigated). Recorded as an open, unowned finding for the hygiene round. No G number,
  and the tally does not change.
- **R92-26** The plan's M3, M4 and M22 signatures were written from memory; Phase B's corrections stand (`+ Array []` for
  M3/M4, `Received:\s+0` for M22). Every future plan's signatures come from a failing log.
- **R92-27** Phase B's findings 1 and 2 are fixed before the commit: the stale `AppShell.tsx` comment (it said the pill
  ships 176 wide) and the `CLAUDE.md` Gate 92 table rows that carried the build's v2.10.0 bytes and digest as the
  shipped tree's (now relabelled, with a row for the v2.11.1 tree).

### DS Gate 92 (v2.11.0, then v2.11.1) — record

The DS Phase B report's register-ready record (`gate92-ds-phaseB\PHASE-B-REPORT.md` §8), verbatim:

> **Gate 92 DS, v2.11.0 (Phase B verified 2026-10-28). G59 is addressed and closed by v2.11.0** (closing the register entry is the MVP's).
> Shipped: `BottomNavigation` labels never wrap (`.mn-bottom-nav__label { white-space: nowrap }`, R92D-5, a deliberate default change); `BottomNavItem.width?: 'fixed' | 'hug'` (default `'fixed'`; `'hug'` = label + `--brand-scale-200` padding, no floor or ceiling; no effect in a `barWidth="fill"` bar, R92D-6/7). Showcase pill demo. Minor release.
> MVP effect: `/transfer` "Scan QR" is one line with no MVP change. To widen "Recipients" the MVP passes `width: 'hug'` on that one item: pill 191.672 × 64 (Recipients 79.672, Scan QR 64; Figma 80 / 62 / 190, 62 → 64 rounding approved).
> Counts: tests 975 → 990, files 72 → 73 (15 new, none edited); folders 56, CSS files 65/65 registered; `style={` 14 in 9; `:hover` 50 / hover-guard 42; icon registry unchanged; no token, glyph or generated file changed. Pins: 49/49 markup identical; boxes move in 10 rows only. `dist/index.js` 5,613,773 B, `dist/index.css` 158,982 B.
> Verification: NC reported NO PROOF; 15/15 mutations proved at their planned lines; three identical full runs (990 / 73).

**v2.11.1** (`c644746c…`, tag object `52b45042…`) is a documentation-only patch
(`gate92-ds-v2111\REPORT.md`): the v2.11.0 commit missed a staged `CLAUDE.md` fix (a Sourcetree re-stage
silently failed) and published tags are never moved. No code, CSS, token or test changed; `build:lib` emits the
same byte sizes. The MVP pins v2.11.1.

**The DS rulings, summarised** (R92D-1 to R92D-4 from `gate92-ds\BUILD-REPORT.md` §3; R92D-5 to R92D-14 from the
DS `CLAUDE.md` Gate 92 DS table):

| | ruling |
|---|---|
| R92D-1 | opt-in, default untouched — sound but incomplete (superseded by R92D-5's deliberate default change) |
| R92D-2 | hug follows Figma — contradicted as written: Figma's component item is fixed; the case study hugs one item |
| R92D-3 | minor release, closed list — not exercised by the first (stopped) session; restated as R92D-8 |
| R92D-4 | mutation plan — not exercised by the first session; restated as R92D-9 |
| R92D-5 | bar labels never wrap, by default (`white-space: nowrap`); no truncation or clipping |
| R92D-6 | per-item hug: `BottomNavItem.width`, default `'fixed'`; hug = label + `Scale/200` padding, no floor or ceiling |
| R92D-7 | in a `fill` bar the per-item field has no effect |
| R92D-8 | one minor release, 2.10.0 -> 2.11.0, closed list |
| R92D-9 | the mutation negative control must typecheck, run, leave its target passing and report NO PROOF |
| R92D-10 | record corrections (main bar node ids, `BottomNavItem` is a data interface, no Storybook, no 64 floor) |
| R92D-11 | "all 98 rows" corrected (8 zero-item rows render no label; the changed property is `text-wrap-mode`) |
| R92D-12 | `CHANGELOG.md` and `docs/component-tokens.md` are part of v2.11.0, inserted after the build |
| R92D-13 | R92D-7 is implemented in the markup (the hug class is never emitted in a fill bar) |
| R92D-14 | R92D-11 to R92D-13 and three corrections missed the v2.11.0 commit and ship in v2.11.1 |

**The MVP re-pin, measured** (`gate92-repin\`): the pill renders 191.672 wide at 375 (x=91.656) and 191.672 at 430 (x=119.156), "Recipients" 79.672, "Scan QR" 64, height 64, at DPR 2 through a Playwright probe
(deleted afterwards), light = dark; both labels one line. The 4 `index-transfer-*` captures (Home's fill bar
under the sheet) and all 356 other committed baselines are byte-identical under v2.11.1.

### The technical forks (Phase A `PAUSE-REPORT.md` §7; accepted under R92-13 and R92-14)

| # | fork | ruling |
|---|---|---|
| X1 | the Transfer item cannot say "opens a dialog" through DS `BottomNavItem` | ship without it (R92-13); **G58** |
| X2 | focus return to the Transfer item | the DS `Sheet` restores focus to what was focused at open; Chromium focuses a clicked button, so it lands on the item (asserted); WebKit does not focus a tapped button, so on iOS it lands on the page — folded into **G58** |
| X3 | where "Coming soon." is raised | the shell's notice slot, a new `'coming-soon'` kind (information, `role="status"`), cleared when the route changes |
| X4 | the Home Crypto card's Send | the picker on its Crypto tab (router state); Back returns to Home on Crypto |
| X5 | Back after the sheet's Send | returns to the screen beneath on its DEFAULT tab — the sheet is shell-level and cannot see a screen's in-screen tab. **A finding (R92-14)**, not worked around |
| X6 | `NoResults`' glyph | a required `icon` prop, no default; the ledger and Receipts pass `filter_list` (render unchanged); the picker passes `search` |
| X7 | "Add crypto" | also "Coming soon." |
| X8 | `Recipient.kind` | in the model now; Gate 93 reads it (Decision 22A) |
| X9 | the photos | a centre square, JPEG q0.9, not resized to a common size; amended by R92-12 (strip trimmed) |
| X10 | the picker's tabs | Home's existing two rules (`homepage.css`, SYS-11 / A3), not a new mechanism |
| X11 | walk states | the sheet photographed over `/` only (asserted over `/finance` and `/more`); a no-match state added; "search with matches" and a "Coming soon." state declined |
| X12 | recipient order | Figma's; newest-send-first arrives with Gate 93 |
| X13 | the no-match capture | the search field stays focused; its ring is in the baseline |

### G54–G57 — entered closed (closed in the DS at Gate 91, v2.10.0)

| gap | closed by |
|---|---|
| **G54** | `SelectWalletAccount.leadingSlot`, a 40px decorative slot before the name stack |
| **G55** | `TransferAmount`, all four Figma variants, rows derived from the item count |
| **G56** | `people` and `qr_code_scanner`, Material Round package glyphs (registry 109 -> 111). **Gate 92 is the first consumer of both** (the repurposed bar) |
| **G57** | `FieldMessage` plus `FormField`: field messages as part of the form row |

Only G56 has a consumer at this gate. G54, G55 and G57 are Gate 93's (the amount screen and its pickers).

### G58 — a bottom-bar item cannot say it opens a dialog (opened, DS round)

| | |
|---|---|
| **where** | DS `BottomNavigation` / `BottomNavItem` (`src/components/Navigation/BottomNavigation.tsx`); MVP consumer `src/shell/AppShell.tsx` (the Transfer item) |
| **what** | the Transfer item is a native `<button>` named "Transfer" with no `aria-current` — correct — but `BottomNavItem` has no way to add `aria-haspopup="dialog"` or `aria-expanded`, so a screen reader is not told the item opens a dialog or whether it is open. And WebKit does not focus a tapped `<button>`, so on iOS the DS `Sheet`'s focus restore (to whatever was focused at open) lands on the page rather than the item; Chromium focuses it (asserted in `transfer.spec.ts` B2) |
| **decision** | registered, fixed in the DS round: an item-level way to declare "opens a dialog" (`aria-haspopup` / `aria-expanded`) and a way for the consumer to focus the item. Not patched from the MVP (rule 3; R92-13) |

### G59 — a bottom-bar item cannot size to its label (entered CLOSED: DS v2.11.0, shipped in v2.11.1)

| | |
|---|---|
| **where** | DS `BottomNavigation.css` (`.mn-bottom-nav__item`, width `--brand-scale-1300` = 64); MVP consumer the repurposed bar on `/transfer` |
| **what** | Figma `1266:14391` draws the hug pill 190 wide with a "Recipients" item 80 wide and "Scan QR" 62. Under DS v2.10.0 (the build's pin) the item was a fixed 64 with a 48px content box, so the pill measured 176 at both widths and "Scan QR" wrapped onto two lines (48×32) where Figma draws one. Phase A's "0.17 to spare" had been measured against the item, not its content box. That was the gap; it does not ship |
| **decision** | **CLOSED (R92-21, Decision 25 = C).** DS v2.11.0 makes bar labels never wrap and adds `BottomNavItem.width: 'hug'`; the MVP pins v2.11.1 and marks "Recipients" `width: 'hug'`. The pill renders 191.672 (Figma 190, the approved 62 -> 64 rounding), "Recipients" 79.672, "Scan QR" 64, both labels on one line. |

### Findings, recorded and not fixed

- **The repurposed bar (G59) was resolved before the commit.** On DS v2.11.1 both labels sit on one line and the pill is 191.672 wide ("Recipients" 79.672, "Scan QR" 64), measured at DPR 2 at 375 and 430 in both themes (R92-21). The build's v2.10.0 measurement is in G59's "what" row.
- **X5 — Back after the sheet's Send lands on the screen beneath on its DEFAULT tab** (R92-14). The sheet is
  shell-level and cannot read a screen's in-screen tab (B7). A balance card's Send does not have this problem
  (it replaces its own entry with its tab first).
- **The DS names every bottom bar `aria-label="Primary"`**, so the repurposed bar on `/transfer` is also
  "Primary". The two bars never coexist, so no page carries two navigations of one name; noted for the DS round
  beside G58, not opened as its own entry.
- **The sheet over Home is photographed full-page** (1125 tall at 375, 1136 at 430): the scrim follows the
  viewport, so the page below the fold is undimmed in `index-transfer-*` — the Gate α artifact, not a defect.
- **`npm audit` reports 3 high findings, not Gate 85's 2.** `js-yaml` and `source-map-js` as before, plus `vite`
  (upstream advisories against `launch-editor` and two Vite dev-server advisories). All dev-time; none reaches
  `dist`. Not fixed (the hygiene round).
- **npm wrote `package.json` and `package-lock.json` with LF** where the checkout is CRLF. Inert: git normalises
  (numstat 1/1 and 3/3).
- **`TransactionMark`'s comment says `Logo` and `Avatar` share one ramp**; in box terms `Logo l` is 56 and
  `Avatar l` 40 (Phase A §9.6). At `l` the logo's artwork paints 40, so the picker matches Figma. Not fixed (outside
  this gate's edit list).

### Corrections to the record (insert-only; earlier text is left as written)

- **The Gate 92 resume prompt predicted the pre-mint run would fail the 16 visual tests "plus the arm-1
  checkpoint test".** Arm 1 compares PNGs on disk with git; before the mint no new PNG exists, so it was GREEN.
  Measured: 16 failed / 1243 passed. Arm 1 fails only after the mint (1258 / 1).
- **Phase A's D8 said mutation M16 (a typo in the image directory) would fail at B8's `naturalWidth` poll.** The build
  corrected it to `e2e/harness.ts:3226` (`settleImages`). **Phase B measured the opposite (R92-25): M16 fails at B8's
  poll, `e2e/transfer.spec.ts` line 138 in the staged spec, and `settleImages` lets the 404 image through.** Phase A's D8
  was right; the correction was wrong.
- **Phase A's D3 said "Recipients" fits "in a 64 item, 0.17 to spare".** The item's content box is 48; see G59.
- **This section, as the build wrote it, said G59 was opened and that the pill ships 176 wide with "Scan QR" on two
  lines.** Corrected by the re-pin (28 Oct 2026, R92-21): G59 is closed, the pill is 191.672, and no label wraps.
  The build's sentences are kept, marked as the v2.10.0 render, where they explain why the gap existed.
- **R92-1 to R92-10 were on no file.** Phase A cited them by number only; their text came from that session's
  transcript and is quoted above.
- **Phase A's draft B7 was titled "Add money and Add crypto" and clicked Add money only.** The build added the
  Add crypto half (X7).
- **The prototype inserted `openTransfer` between `openSettings` and its own comment** in `HomepageScreen.tsx`;
  the build gave each function its own comment.
- **The `nav: 'repurposed'` type has existed since Flow 1** (`a0cfb9c`, 5 Aug 2026), as Phase A said ("the type
  exists, nothing renders it").

### Nothing was removed from this register at this gate.

## 2ap. Status at MVP Gate 93 (2026-10-30) — the amount screen, the review, the send and the success page; DS v2.12.0; G60 and G61 opened

**THE TALLY MOVES BY TWO: G60 AND G61 ARE OPENED.** **60 entries, 34 closed, 26 open; the highest number is G61.**
Derived from §2ao's 58 / 34 / 24: G60 opens (+1 entry, +1 open) and G61 opens (+1 entry, +1 open). 58 + 2 = 60;
34 + 0 = 34; 24 + 2 = 26. Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop half,
G19–G23, G28–G33, G44, G48, G49, G50, G51, G52, G53, G58, `MODEL-1` and `UI-3`. **No MVP-local override was added
for any of them**, and the `G33` workaround class is untouched and still carries its removal condition. **Next
free: section `2aq`, gap `G62`; next free Teku decision 27.**

**The gate ships on DS `v2.12.0`** (`fbc6e2f215194909f5afbc77c7fb83832f82992b`, tag object
`f578fdafdc2158e77c4d75b5b56a83dbca6ce53d`), installed by name; `lint:linkage` PASS against `fbc6e2f21519`. v2.12.0
gave `SelectWalletAccount` its own dismissal (Escape, an outside press, focus leaving) and focus return to the
trigger after Escape or a pick, with no new prop and no render change; `MenuItem`, `Menu` and `Avatar` are
unchanged. No screen rendered `SelectWalletAccount` before this gate, so the re-pin moves no baseline by itself.

**What shipped.** A recipient tap on the picker opens `/transfer/send/<id>` (Figma `1266:14392`, "Send money"):
From (a DS `FormField` + `SelectWalletAccount` with the drawn account menu, `1266:14393`), To (the recipient; the
whole control goes back to the picker with the draft kept), the Transfer Amount field ("RM " + what was typed), the
new balance when the amount is valid, and "Transfer money". It opens a "Review transfer" sheet (undrawn) whose
"Transfer now" writes ONE ledger row through the new `sendMoney` writer and replaces the screen with
`/transfer/done/<id>` (undrawn): "Transfer successful", the amount, From / To / Date, Done (home) and View
transaction (the Transactions tab with that row's detail sheet open). A send to a business is a `payment` in that
business's latest category; to a person, a `transfer` (22A). Schema v1 -> v2 (`Transaction.recipientId?`, an
identity migration). Baselines 372 -> 412 (40 added, 4 changed, 0 deleted); tests 1260 -> 1363 in 47 files;
\|WALK\| 93 -> 103.

### Decisions (Teku)

- **Decision 26 = B** (Teku, 29 Oct 2026, "follow yours"). The account prints **"Main" everywhere**, including the
  transfer screens. Figma's "Main Account" on `1266:14392` / `1266:14393` is a recorded divergence by Teku's choice.
  No seed edit (`FiatAccount.name` is inside the seed fingerprint).
- **Decision 21 = A** (ruled as R93-1, below). No "Today" / "Yesterday" anywhere; 16B stands.
- **Next free Teku decision: 27.**

### Thread rulings (overturnable)

- **R93-1 — Decision 21 = A.** No "Today" / "Yesterday" anywhere. `format.ts` is unchanged; 16B stands. The
  measured case is Phase A's PAUSE-REPORT §6 (option B moved 84 baselines, C 60; the harness clock sits inside the
  seed's date range, so a "Today" heading would land mid-list).
- **R93-2 — Ruling 23 (DESIGN D13).** `BankHolding` gains `accountNumber` and `bankCode`; the masked `accountNo`
  field is removed and `maskedAccountNo` derives it. Main reads `6235474597` / `MN` -> `•••• 4597` (it was an
  authored `•••• 8842` the file never showed); Joint gets an undrawn full number ending `3160` (`7718203160`),
  so it still reads `•••• 3160`. `FiatAccount` is NOT widened (it is inside the seed fingerprint); the From field
  reads the number through the holding with the same `accountId` (`bankHoldingFor`, `cashAccountLine`). Moving the
  number onto the account record is registered for the next seed re-dating.
- **R93-3 — Joint's mark is a photo (DS R93D-1).** `public/media/profile/joint-account.svg` is a byte copy of the
  DS's read-only export of `192:8180` (`Avatar/photo/Placeholder`), sha256 `12abd3c7…1b22ac06`, served through
  `accountMarkUrl()` in `media.ts`. Drawn through `MenuItem type="account" avatarSrc` and, when Joint is the From
  account, `leadingSlot={<Avatar size="l" src=… />}`; `avatarName` is omitted so `alt=""`. Main's mark is
  Margaret's profile photo (`mediaUrl('profile')`), as drawn. **The raw `#77c3cc` fill is image content** (DS
  R93D-1): the token rule does not reach a file under `public/media/`.
- **R93-4 — The From menu's dismissal is the DS's (v2.12.0).** The screen adds NO Escape or outside-press listener
  (fork X10 is superseded). A pick calls the screen's close; the DS returns focus to the trigger (asserted).
- **R93-5 — The confirmation is a `Sheet` "Review transfer" over the amount screen** (X1), primary "Transfer now"
  (X5). Rows in order: the hero amount; To (mark, name, account line); From (`Main · 6235474597 • MN`); Your new
  balance. **No "Type" row (X9 rejected).** Close, Escape, the scrim and Back all return to the amount screen with
  everything kept; nothing on the sheet is editable. Built as a history entry of its own (below), so device Back
  closes it.
- **R93-6 — The success page is `/transfer/done/:transactionId`** (X3), reached by replace, no reference shown
  (X2). Done -> `navigate('/', { replace: true })`. View transaction -> the Transactions tab with that row's detail
  sheet open (X11). An id that names no row, or a row without `recipientId`, -> `/` (replace).
- **R93-7 — The draft and the To chevron** (X4, amended). `TransferDraftProvider` in `AppShell` holds
  `{ amount, fromId }` and clears when the path leaves `/transfer*`. The To control calls `navigate(-1)` when the
  screen was reached in-app (`location.key !== 'default'`), else `navigate('/transfer', { replace: true })`; a
  deep link never backs out of the app (asserted).
- **R93-8 — `settleImages` at the end of `gotoRoute`** (X6), in the first batch. Phase A measured it inert (1258
  passed; the 2 failures were git arms that cannot run in a copy). **`settleImages` was never in `gotoRoute`**,
  which contradicts Gate 51-B's record that it ran "at the end of `gotoRoute`".
- **R93-9 — The currency chevron says "Coming soon."** (X7).
- **R93-10 — The `:recipientId` expansion is total over `RECIPIENTS`** (X8, the Gate 80 precedent): 5 states.
- **R93-11 — `sendMoney`, the row, the schema, the category and recents are DESIGN D8, D9 and D10.** One argument;
  `sendRowProblem` judges the row against the committed accounts BEFORE any setter, then two sibling pure updaters.
  It never copies `topUpGoal`'s throw inside an updater and never calls `addTransaction` or `adjustFiatBalance`.
  `kind` follows 22A. Schema v1 -> v2 with an identity migration, a validator, a reload test and a no-reload test.
  `DB_VERSION` does not move. **The zero-amount predicate is not worsened:** `sendRowProblem` requires
  `amount < 0` strictly, so this writer cannot emit the row `transactionDisposition`'s `>= 0` test would call income.
- **R93-12 — The amount field is DESIGN D5.** The header reads "Send money". The input is not a `Field
  type="number"` but `SelectTransfer`'s own text input (`inputMode="decimal"`, `role="combobox"`): **a finding
  against G49, not a fix** — the drawn control is the DS's, and it has no number type.
- **R93-13 — the records below.**

### The records (R93-13)

- **R92-25's "spec line 138" is line 160.** At `mvp-gate92` the `naturalWidth` poll of `transfer.spec.ts` B8 is
  line 160. **And R92-25's finding no longer describes this tree:** with `settleImages` now at the end of
  `gotoRoute` (R93-8), a broken picker image fails in the harness before B8's poll is reached.
- **The zero-amount `>= 0` test is at `derive.ts:2106`** on `mvp-gate92` (Gate 83 said `:2112`; the file grew).
  Still OPEN AND UNOWNED; not worsened (R93-11).
- **Decision 21 = A, Decision 26 = B** (above).
- **The DS v2.12.0 re-pin** (above).
- **G60 opened** (below).
- **The Joint mark's raw fill** (R93-3).
- **Figma-internal disagreements (Phase A §2.4):** the To field draws a chevron on `1266:14392` and none on
  `1266:14393`; the To field is a DETACHED frame named "Input" on both frames while From is a real `Input` instance.
  Built with the chevron, because the registered scope gives it a job.

### G60 — Escape in an open `Select` inside a `Modal` closes the whole `Modal` (opened, DS round)

| | |
|---|---|
| **where** | DS `Select` (`src/components/Select/Select.tsx`) inside DS `Modal`; MVP consumer `src/flows/finance/components/PresetModals.tsx` |
| **what** | DS R93D-4: v2.12.0 gave `SelectWalletAccount` window-capture Escape handling (the first Escape closes the menu, the second the dialog). `Select` did not get it, so in `PresetModals`' open `Select` one Escape closes the whole `Modal` |
| **decision** | registered, fixed in the DS round (the same dismissal `SelectWalletAccount` gained). Not patched from the MVP (rule 3) |

### G61 — no `Logo` size fits the 20px currency-flag slot (opened, DS round)

| | |
|---|---|
| **where** | DS `Logo` (`Logo.css`: `xs` 14, `s` 32, `m` 40, `l` 56) inside `ElementWrapper size="m"` (20); MVP consumer `src/flows/transfer/SendScreen.tsx` (`SelectTransfer`'s `currencyFlag`) |
| **what** | Figma `1266:14392` draws the MYR flag at 20px. DESIGN D3 proposed `<ElementWrapper size="m"><Logo name="flag"/></ElementWrapper>`, which renders the logo at its default 40 and paints over "MYR" (found by looking at the build's first render). No `Logo` size is 20 |
| **decision** | shipped at `Logo size="xs"` (14px, centred in the 20px wrapper): 6px short of Figma, not overlapping. Registered for the DS round (a 20px `Logo` size, or a flag sized by its wrapper). No MVP override of DS geometry |

### Findings, recorded and not fixed

- **The To control announces a listbox it never opens.** It is a `SelectWalletAccount` pinned closed, whose
  `<button>` carries `aria-haspopup="listbox"`; pressing it navigates to the picker. The DS has no way to say "this
  trigger navigates". DS round, beside G58.
- **The DS `FormField` renders a `Label`**, so `section-headers.spec.ts`'s header claim that "`Label` is used by no
  other DS component" stopped being true at DS v2.10.0. `.mn-form-field__label` was added to its reviewed
  exceptions (outside this gate's closed list; reported).
- **The success page has no reference**, by X2; it is one tap away in View transaction, whose detail sheet prints
  it.
- **The review is a history entry.** "Transfer money" pushes the same path with `{ review: true }`; ✕ / Escape /
  scrim pop it. "Transfer now" writes, pops it, and the screen then REPLACES itself with the success page — so Back
  from the success page lands on the picker (measured) and the same money can never be re-offered (the draft is also
  cleared). A reload restoring `{ review: true }` with no draft behind it shows no sheet.
- **View transaction replaces** the success page, like Done: both leave the flow.
- **`npm audit` still reports 3 high findings** (Gate 92's set); no change from `idb`, unchanged by the re-pin.
  Hygiene round.

### Corrections to the record (insert-only; earlier text is left as written)

- **Gate 51-B's "the end of `gotoRoute`"** — `settleImages` was never there (Phase A, every tag from `mvp-gate51b`
  to `mvp-gate92`). It is there from this gate on (R93-8).
- **R92-25's "line 138"** is line 160 (above).
- **DESIGN D3's flag composition** overflowed its slot (G61).
- **DESIGN D4's "the screen adds a capture-phase `pointerdown` outside-close and an Escape handler"** is superseded
  by DS v2.12.0 (R93-4).
- **`section-headers.spec.ts`'s "`Label` is used by no other DS component"** (above).

### Nothing was removed from this register at this gate.

## 2aq. Status at MVP Gate 94 (2026-11-02) — merchant-wide recategorisation; DS v2.12.0; no gap opened

**THE TALLY DOES NOT MOVE: 60 entries, 34 closed, 26 open; the highest number is G61.** No DS gap was opened or
closed, and no MVP-local override was added for any open one. Still open and still deferred, unchanged: G6, G13, G14,
G17's prop half, G19–G23, G28–G33, G44, G48, G49, G50, G51, G52, G53, G58, G60, G61, `MODEL-1` and `UI-3`. **Next
free: section `2ar`, gap `G62`; next free Teku decision 28.**

**The gate ships on DS `v2.12.0`**, unchanged (no re-pin, no DS file read or written). It reverses the second half of
Decision 11 = A ("no merchant-wide prompt and no rules store") and discharges the obligation that decision recorded
(`2al`: "the first flow that creates purchases also builds the merchant-wide choice"). Gate 93's `sendMoney` is that
flow.

### Decision (Teku)

- **Decision 27 = A** (Teku, 2 Nov 2026). Every change to a new category on a purchase goes through "Which
  transactions?", including shops with one purchase. Anchor: Revolut's help page ("After selecting the new
  category, a pop-up will ask you which transactions to move").
- **Next free Teku decision: 28.**

### Thread rulings (overturnable)

- **R94-1 (X1).** The choice is a THIRD VIEW in the existing category sheet, "Which transactions?", back on the left
  and ✕ on the right; the Gate 81-C held height and the Gate 89-B focus rule are unchanged.
- **R94-2 (X2).** Revolut's labels verbatim: "Only this transaction" and "All from this merchant". The merchant is
  named in the live preview line, not in the option.
- **R94-3 (X3).** "Only this transaction" comes first and is focused on arrival. Nothing is pre-selected; a tap
  commits. The least destructive option is the one Enter reaches.
- **R94-4 (X4).** Picking the row's CURRENT category writes nothing and skips the step (Gate 89's test stands).
- **R94-5 (X5).** A rule matches the exact `Transaction.merchant` string.
- **R94-6 (X6).** "Only this transaction" leaves an existing rule alone.
- **R94-7 (X7).** `sendCategory`'s `rules` parameter is REQUIRED (the omitted-prop trap). Order: rules, then the
  latest payment, then Others; a person is always Others.
- **R94-8 (X8).** Two walk states, `[overlay:category-scope]` and `[store:recategorised-all]` on Entertainment: +8
  baselines.
- **R94-9 (X9).** No undo surface. Re-picking "All from this merchant" replaces a rule; Reset data clears them all.
  No help page sources a rule list. **A rules list in Settings is registered as a paused item.**
- **R94-10 (X10).** The Reset confirmation copy is unchanged ("Everything you've added or changed is removed"
  already covers rules; naming them would move the Settings baselines for no new information).
- **R94-11.** Schema v3: `categoryRules` is the sixth record key, with an empty-collection migration, a validator
  that rejects a merchant named twice, `seedFingerprint` unchanged (no tester reset) and `DB_VERSION` unchanged.
- **R94-12.** B3 uses the bottom-nav locator (`.mvp-shell__nav .mn-bottom-nav__item` with `hasText: 'Transfer'`). A
  `getByRole` name match is a substring match and matched 38 "Fund Transfer" ledger rows.
- **R94-13.** The records below.

### What shipped

After a category pick on a purchase the sheet asks "Which transactions?". "Only this transaction" is Gate 89's
one-row write. "All from this merchant" rewrites every PURCHASE from that merchant (`recategorisedAllFrom`, through
`canRecategorise`, so a refund or transfer carrying the same name never moves) and stores a `CategoryRule`
(`withCategoryRule`, an upsert keyed on the merchant) in one commit of two sibling pure updaters
(`recategoriseMerchant`, validated outside the updaters, R89-8). `sendMoney` is the only writer that creates a
purchase, so `buildSend` reading the rule through `sendCategory` is the whole of "future rows" today. A live preview
line states the effect and its count from the live ledger ("All from this merchant changes 28 transactions from Aeon
Big to Dining & Leisure, and future ones too."). Back, ✕, Escape and the scrim write nothing. No toast.

**Schema v2 -> v3.** `SCHEMA_VERSION = 3`; `MIGRATIONS[2]` adds `categoryRules: []` and passes a non-object through;
`isStoredCategoryRule` validates; `storedRecordsProblem` reports "categoryRules names a merchant twice".
`seedFingerprint()` hashes the five raw seeds and the seed holds no rules, so **no tester is reset**: a stored v2
snapshot classifies `migrated`, gains an empty collection and is written back whole on the next commit. A v3 store
opened by v2 code is read-only (unchanged mechanism). The provider must report the `categoryRules` atom or ALL
persistence stops (`reportState` waits for every record key); mutation B2b pins it.

**Walk states and tests.** |WALK| 103 -> 105 (`31 + 8 + 57 + 9`), `OVERLAY_STATES` 56 -> 57, `STORE_STATES` 8 -> 9;
baselines 412 -> 420 (8 added, 0 changed, 0 deleted); tests 1367 -> 1395 in 48 files (`merchant-rules.spec.ts`, 12:
N1–N6 in Node, B1–B6 in the browser; `visual` 420, `routes` 211, `section-headers` 212). `recategorise.spec.ts`,
`send.spec.ts` and `persistence-writers.spec.ts` changed only where a pick now passes through the scope view, a
signature gained its required parameter, or the schema version moved 2 -> 3.

### The records (R94-13; insert-only, earlier text is left as written)

- **R93-14 was never recorded.** It is the Gate 93 fix-before-commit: `sendCategory`'s tests N9–N12 on synthetic
  rows, written after Phase B's survivors S4b and S4c. The Gate 93 record should read `send.spec.ts` **25** tests
  and the suite **1367 in 47 files**, not 21 and 1363.
- **Decision 11's wording.** On disk 11A is "one recategorisation changes that transaction only; no merchant-wide
  prompt and no rules store". Gate 94 reverses its second sentence and discharges the obligation 11A recorded. It
  does not "complete 11A".
- **Decision 13 = A** (Teku, 21 Oct 2026, shipped at Gate 90). The review thread's "13 B deferred" was wrong.
- **Monzo offers three options** (this payment only / this and future / all past and future). The two-option scope
  follows Revolut.
- **No Malaysian app's behaviour is sourced.** MAE's FAQ PDF failed to fetch four times; no help page from GXBank,
  Touch 'n Go, Boost, AEON Bank or Ryt Bank describes a category change.
- **In dark mode the scope view's unselected rows paint black.** This is the existing DS-round `OptionList`
  behaviour (1A), the same item as the Funding Source and category pickers; nothing new.
- **`sendCategory` already followed a business's latest payment**, so straight after "All" a send landed in the new
  category with or without a rule. The stored rule changes the outcome only after a later one-off on the newest row
  (B3, B6). It is what makes "All" mean "future ones too".

### Findings, recorded and not fixed

- **The seed is uniform:** every merchant's 220 purchases share one category (17 purchase merchants, no case
  collisions, no transfer sharing a purchase merchant's name), so the rules are proved on synthetic rows where that
  matters (N1, N2).
- **The `category-scope` captures are 19,054 px tall** (the whole ledger behind the sheet, about 2 MB each); the
  known capped-capture item (`2ad`) applies.
- **Build finding: `git apply` run outside the repo rewrote the LF scratch files as CRLF** (`core.autocrlf=true`),
  so a converter that then added CR doubled them. The files were restored from the control copy by bytes and the
  apply re-run with the converter normalising first. Any future "apply a diff to CRLF files" step must normalise
  after `git apply`, not before.

### Nothing was removed from this register at this gate.

## 2ar. Status at MVP Gate 95 (2026-11-04) — Flow 4 closed; two walk findings opened (G62, G63); the Gate 93 and Gate 94 Phase B records

**THE TALLY MOVES BY TWO: G62 AND G63 ARE OPENED.** **62 entries, 34 closed, 28 open; the highest number is G63.**
Derived from §2aq's 60 / 34 / 26: G62 opens (+1 entry, +1 open) and G63 opens (+1 entry, +1 open). 60 + 2 = 62;
34 + 0 = 34; 26 + 2 = 28. Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop half,
G19–G23, G28–G33, G44, G48, G49, G50, G51, G52, G53, G58, G60, G61, `MODEL-1` and `UI-3`. **No MVP-local override was
added for any of them**, and the `G33` workaround class is untouched and still carries its removal condition.
**G63 is opened UNCONFIRMED (below); if it is closed as not-reproduced the tally reads 62 / 35 / 27.** **Next free:
section `2as`, gap `G64`; next free Teku decision 28.**

**The gate ships on DS `v2.12.0`**, unchanged (`fbc6e2f215194909f5afbc77c7fb83832f82992b`, `lint:linkage` PASS at
this gate). Gate 95 wrote Flow 4's completion record (`FLOW-4-COMPLETION.md`) and changed no code, no spec, no
baseline and no config: **420 PNGs, digest `254a1aab4a0692904ccfaa0fe7978e5d5f516f37bde8acac5a5837d4a4e5b737`
before and after; `--list` 1395 tests in 48 files.** The two findings below came from Teku's walk of the live site
at `main@8540004`, on a desktop browser at phone width [carried]; both were checked against the committed baselines
and the source before being filed. A throwaway probe (outside the repo, in
`D:\Claude\_handoffs\gate95\`) measured G63 in the harness's Chromium; the dev server it used was stopped and no
file in the repo was touched.

### G62 — the To field's recipient mark overflows its slot when the recipient is a business (opened, MVP-side)

| | |
|---|---|
| **where** | MVP `src/flows/transfer/SendScreen.tsx:204` (`leadingSlot={<TransactionMark mark={recipient.mark} size="l" />}`) and `src/components/TransactionMark.tsx`; DS `SelectWalletAccount.css` `.mn-select-wallet-account__leading` (a fixed 40 × 40 flex box, no `overflow` rule), `Logo.css` (`l` = 56, `m` = 40) and `Avatar.css` (`l` = 40, `m` = 32) |
| **what** | On "Send money" the To field for **Aeon Big** and **Caring Pharmacy** shows the logo disc far larger than the From field's photo. Measured on the committed `transfer-send-recipient-aeon-big-375-light` baseline (decoded at pixel level): the disc is **56 × 56** at x 21–76, y 245–300, against a field whose border is at x = 16 and whose top and bottom borders are at y = 242 and 303 — so it does **not cross the left border** (it is 5px inside it) but it fills the field's inner height to within 2px of the top and bottom borders and sits flush against the name text at x ≈ 78. The slot is 40 × 40, so the mark overflows it by 8px on every side. Identical at 430 and in dark; Caring Pharmacy's disc is the same size (read from its 375 baseline). The three **photo** recipients are `Avatar size="l"` = 40 and fit, as does the From field's photo. The same `size="l"` is passed at `ReviewTransferSheet.tsx:61` and `TransferScreen.tsx:78`; in the picker baseline the orange pixels span 36px across at 375 (a rough read, not isolated per row), which suggests the picker's row constrains the mark where the To slot does not — the review sheet's To row is **not measured** (no baseline of a business recipient's review exists) |
| **cause** | `TransactionMark`'s `size` is one value for two DS components whose ramps differ: its comment says `Logo` and `Avatar` "share one ramp", but `Logo` `l` is 56 and `Avatar` `l` is 40 (Logo `m` 40, Avatar `m` 32). A photo or initials mark and a merchant `Logo` of the same `size` therefore differ by 16px. Gate 92's record already noted the mismatch ("`Logo l` is 56 and `Avatar l` 40", §2ao findings) and left it |
| **proposed fix** | **MVP-only.** Pass the size that gives a 40px mark per kind — for the To slot, `Logo m` for a merchant mark and `Avatar l` for a photo — either by a `size` mapping inside `TransactionMark` (the one component that knows which DS component it renders) or at the two `leadingSlot` / `leading` call sites. It moves the baselines of the two business recipients' send states only (`transfer-send-recipient-aeon-big-*`, `…-caring-pharmacy-*`, 8 files), and the review state if one is added. **Optional DS hardening:** `.mn-select-wallet-account__leading` could clip or scale its child (`overflow: hidden` or `> * { max-height: 100% }`) so a mis-sized mark cannot overflow; that is a DS decision and is not required to fix this |
| **decision** | registered; **not fixed at this gate** (documents only). Owner: the next gate that edits `SendScreen.tsx` or `TransactionMark.tsx` |

### G63 — a focus ring on the transaction detail sheet's ✕ after View transaction (opened UNCONFIRMED)

| | |
|---|---|
| **where** | MVP `src/flows/finance/TransactionsLedger.tsx:137-147` (the sheet is opened by id from router location state, read once in the `detailId` initialiser and then dropped); `src/flows/transfer/TransferDoneScreen.tsx:76-86` (View transaction); DS `Sheet.tsx:198-203` (open-time focus: `(initial[0] ?? panel)?.focus()`, a plain `.focus()`) and `OverlayHeader.css` (the close control's `:focus-visible` ring) |
| **what** | Teku reports a focus ring on the detail sheet's ✕ when he arrives from the success page by a mouse or touch tap on View transaction, against Gate 89-B's rule that a pointer action leaves no ring. **Not reproduced with a pointer.** Probe, Chromium 151 (the harness's), 375 × 812 at DPR 2, dev server, the real flow (picker → Aeon Big → 9.99 → Transfer money → Transfer now → View transaction): active element after the sheet opens is in every case `button.mn-overlay-header__control` ("Close") inside `.mn-sheet`, and — **mouse:** `:focus-visible` false, outline `none`; **touch (`tap`):** false, `none`; **mouse after typing the amount with real key events:** false, `none`; **keyboard (Enter on View transaction):** `:focus-visible` **true**, `solid 2px rgb(4, 110, 255)` |
| **cause** | The sheet's open-time focus is the DS's plain `.focus()`, so whether the ✕ rings follows the browser's own `:focus-visible` heuristic for script focus — a ring after a keyboard activation, none after a pointer one — exactly as Gate 89-B measured for the same control after a click-open versus an Enter-open. **Gate 89-B's rule is the MVP's own focus returns to the Category control (`focus({ focusVisible: false })` after a pointer pick); it does not govern the DS `Sheet`'s open-time focus.** Teku's observation is therefore consistent with a keyboard activation, or with a Chrome build whose heuristic differs from 151; which one is unestablished |
| **proposed fix** | None until it reproduces. If it does with a pointer: the sheet is opened with no user-input event in the new document (the tap landed on a route that has since unmounted), so the open-time focus should be made pointer-aware in the **DS** `Sheet` (a `focusVisible: false` on its initial focus when the opening input was a pointer), not patched from the MVP (rule 3). A device repro (input method, browser and version) is what is needed |
| **decision** | registered **unconfirmed**; **not fixed**. Closed as not-reproduced if a device repro does not arrive by the next flow's close |

### Walk note — not a gap

The review thread's walk step said to pick an "Entertainment" category. **There is none:** the seven categories are
Bills & Utilities, Groceries, Dining & Leisure, Healthcare, Transport, Shopping and Others / Misc
(`TRANSACTION_CATEGORIES`, `src/data/transactions.ts:135-141`); the seeded *budget* named Entertainment counts
`dining` (`src/data/budgets.ts:36-38`). A correction to the walk instructions; no product change. **Also recorded:**
Teku's walk was on the live site in a desktop browser at phone width [carried]; a **real-phone walk of Flow 4 is
still unconfirmed**, and the iOS focus behaviour in G58 can only be seen there.

### The Gate 93 Phase B record (30–31 Oct 2026), condensed from its report [reported]

Source: `D:\Claude\_handoffs\gate93-phaseB\PHASE-B-REPORT.md`, which was never inserted here (Gate 90's was, in §2ao).
Premises held: 412 baselines, digest `6cccb8345ba348f26dee98a8f7fdd1a13771617aac61443581cd7db2140bf720` in both its
filesystem and git-blob forms, 1363 tests in 47 files, `lint:linkage` PASS on v2.12.0. **Mutation run:** negative
control refused as required; **29 proved**; S27b (a contrast case) passed by design; **S4b and S4c SURVIVED** —
`sendCategory`'s `kind` clause and its "latest row" rule had no test that could fail, because the seed has one
category and one kind per business. That is why the Gate 93 fix-before-commit added tests N9–N12 on synthetic rows
(R93-14, recorded at §2aq). A live check: 20 of 20 fresh contexts landed on `/transfer` after Back from the success
page, with `history.length` unchanged. **Three clean runs: 1363 passed each, 58.8 / 53.9 / 54.5 minutes.** Run 3 was
void — the PC slept (2.5 h, Kernel-Power events) — and a replacement run 3b passed. Process findings: "three clean
runs, nothing else running" is not safe on a machine that can sleep (hold it awake or keep runs shorter than the
idle timer); the draft S4 (drop the clause and take the earliest row together) is not detectable from this seed.

### The Gate 94 Phase B record (3–4 Nov 2026), condensed from its report [reported]

Source: `D:\Claude\_handoffs\gate94-phaseB\PHASE-B-REPORT.md`. Premises held: HEAD `ee780f91843c…`, staged 25 paths (8
PNGs), 420 baselines, digest `254a1aab4a0692904ccfaa0fe7978e5d5f516f37bde8acac5a5837d4a4e5b737` in both forms, 1395
tests in 48 files, `lint:tokens` 121 files / 4 exemptions, `lint:linkage` PASS, `SCHEMA_VERSION = 3`. **Mutation run:**
negative control (type-valid, ran, target passed, NO PROOF) as required; every planned mutation PROVED, each landing at
its spec line and signature, each restored byte for byte, each re-passing. **A live check of seven scenarios** (Only this
transaction; All from this merchant — the preview read "changes 28 transactions", stored 28 as `dining` and one rule;
Back, ✕ and Escape each writing nothing; the current category skipping the step; a rule surviving a reload and deciding
a later send) all passed with 0 console errors. `build:package` exit 0: entry chunk **5,979,569** bytes (Gate 93:
5,977,508), CSS **200,664** (200,549), 0 `modulepreload`, the OCR chunks unchanged. **Three clean runs of the staged
tree: 1395 passed / 0 failed each, 53.3 / 53.8 / 56.4 minutes, npm exit 0, 0 `writing actual`, digest unchanged.** The
known `section-headers` mount-timing flake did not appear. Process findings: B4's matcher is at
`merchant-rules.spec.ts:286` not `:385`; R1b's predicted signature was wrong and was re-aimed; the inherited driver
tested signatures with `new RegExp` so a signature containing `expect(received)` could never match — changed to a
literal substring test.

### Corrections to the record (insert-only; earlier text is left as written)

- **The Gate 93 and Gate 94 Phase B records were on no file in this repo** until this section.
- **The Gate 95 brief called the frames `1266:14389`–`14393`.** `14389` is the Section; the screens are
  `14390`–`14393`.
- **The Gate 95 brief said G62 shows the mark "overlapping the To field's left border".** Measured: it overflows the
  slot, not the border (G62).
- **The Gate 95 brief described G63 as a ring after a mouse or touch tap.** Not reproduced with a pointer (G63).
- **The Gate 95 brief cited "R93D" rulings.** Only R93D-1 and R93D-4 are cited on this repo's disk; the rest are in the
  DS repo's Gate 93 record.

### Nothing was removed from this register at this gate.

## 2as. Status at MVP Gate 96 (2026-11-04) — Flow 5 part 1: the crypto recipient picker and Select Token; DS v2.12.0; G64, G65 and G66 opened; Decisions 28–31

**THE TALLY MOVES BY THREE: G64, G65 AND G66 ARE OPENED.** **65 entries, 34 closed, 31 open; the highest number is
G66.** Derived from §2ar's 62 / 34 / 28: three opens (+3 entries, +3 open). 62 + 3 = 65; 34 + 0 = 34; 28 + 3 = 31.
Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop half, G19–G23, G28–G33, G44, G48,
G49, G50, G51, G52, G53, G58, G60, G61, G62, G63, `MODEL-1` and `UI-3`. **No MVP-local override was added for any of
them**, and the `G33` workaround class is untouched. **Next free: section `2at`, gap `G67`; next free Teku decision 32.**

**The gate ships on DS `v2.12.0`**, unchanged (`fbc6e2f215194909f5afbc77c7fb83832f82992b`, `lint:linkage` PASS). It
builds Flow 5's first two screens — the Crypto tab of `/transfer` (Figma `1266:14395`) and Select Token at
`/transfer/crypto/:recipientId` (`1266:14396`) — and no writer, no schema change and no DS change. G64–G66 are the
DS shortfalls the NEXT two gates meet (the amount screen and the fee sheet, Gate 98); R96-6 rules that a DS gate
(97) fixes them first, following Figma.

### Decisions 28–31 (Teku, 4 Nov 2026: "Decision follow yours, Great recommendations")

| # | ruling | built at |
|---|---|---|
| **28A** | the crypto confirm follows the drawing: the amount screen grows in place after the Network Fee sheet; the summary state is its own history entry so device Back returns to the editable amount | Gate 98 |
| **29D** | `CRYPTO_HOLDINGS` is hashed into `seedFingerprint` when crypto holdings become stored, resetting testers once | Gate 98 |
| **30F** | a grey helper line under To: "Only send <TOKEN> to wallets on the <network> network." | Gate 98 |
| **31H** | Teku supplies the four recipient photos | **Gate 96** (below) |

Thread rulings R96-1 … R96-16 (overturnable) are recorded in `CLAUDE.md`'s Gate 96 section; R96-12 to R96-16 are the
recorded divergences (the crypto contacts' newest-send order, six holdings, Next in flow, focus after a failed Next, and the
README listing).

### G64 — `SelectTransfer` inside a `FormField` never renders its caption (opened, DS)

| | |
|---|---|
| **where** | DS `src/components/SelectTransfer/SelectTransfer.tsx:75-81` (R91D-7: "Figma's case study turns it off") |
| **what** | Inside a `FormField` the `label` caption is not rendered. Flow 5's amount field (`1266:14397` / `1266:14398`) draws the caption — the token quantity "0.313 ETH" — inside the field labelled "Transfer Amount". Flow 4's frame turned it off; Flow 5's shows it |
| **proposed fix** | DS: render the caption inside a `FormField` when the caller passes one (an explicit prop rather than the presence of `label` alone, so Flow 4's field does not change) |
| **decision** | registered; **DS Gate 97** (R96-6, R96-10) before the amount screen |

### G65 — `HeaderDefault.title` is a plain string; Flow 5 draws a two-colour title (opened, DS)

| | |
|---|---|
| **where** | DS `src/components/Header/HeaderDefault.tsx:7` (`title?: string`) |
| **what** | `1266:14397` draws "Send **Ethereum**" with the token name in primary blue. A string cannot carry the second colour |
| **proposed fix** | DS: an optional emphasised part of the title (for example `titleEmphasis`), styled by the DS with a mapped token, so no consumer passes markup |
| **decision** | registered; **DS Gate 97** (R96-6) |

### G66 — no single-choice row with a sub-line and a trailing value (opened, DS)

| | |
|---|---|
| **where** | DS `Radio.tsx` (`label` only) and `OptionList.tsx:41-46` (options `{ id, label }`) |
| **what** | The Network Fee sheet (`1266:14399`) draws two rows, each "tier / duration / price / radio at the end" (detached `Field` frames holding `Code parts / <RadioIcon>`, inventory B2). No DS row carries a sub-line and a trailing value with single-choice semantics |
| **proposed fix** | DS: an `OptionList` option with an optional sub-line and trailing value (Flow 8's filter and Flow 9's pickers would use it too), or a fee-tier row |
| **decision** | registered; **DS Gate 97** (R96-6) |

### Notes — not gaps

- **DS Figma `<Transfer amount>` (`191:12031`)**: the `•` separator uses a raw style (`Mcfont/Caption/2`, `Neutral02
  #6b7280`), not a token. The coded `TransferAmount` already uses `type-body-caption`. Record only.
- **`SelectTransfer.currencyFlag`** expects a 20px mark; a token logo meets the same `Logo` ramp gap as G61 (no `Logo`
  size is 20). Covered by G61; no new number.
- **Select Token's row is DS `MenuItem type="crypto"`, used outside `Menu`.** Figma draws `Item/list` with no selected
  state; `ListItem` has none. `MenuItem`'s crypto type carries exactly the drawn four labels and a selected treatment
  (`.mn-menu-item--selected`: a 10% primary tint, primary text). `Menu` itself paints a floating panel the page must
  not have, so the screen supplies the `role="listbox"` and `Menu`'s roving keyboard model itself (about 25 lines).
  Not a gap — composition of DS parts — but it is the shape G66's fix would serve; a flat, selectable list of rich rows
  would let the screen drop its own listbox code.
- **Figma `1266:14396` pins "Next" to the bottom** (`Frame 464` at y=665 over a fade); the MVP keeps it in flow and
  sticky, on Gate 80's precedent (pinning needs a shell change or a viewport-height floor). Recorded divergence.

### Nothing was removed from this register at this gate.

## 2at. Status at MVP Gate 98 (2026-11-06) — Flow 5 part 2: the amount screen, the Network Fee sheet, the summary and the send; DS v2.13.0; G61, G64, G65 and G66 closed; G67 opened; Decisions 33 and 34

**THE TALLY MOVES: FOUR GAPS CLOSE AND ONE OPENS.** **66 entries, 38 closed, 28 open; the highest number is G67.** Derived
from §2as's 65 / 34 / 31: G61, G64, G65 and G66 close (DS v2.13.0), so closed 34 + 4 = 38 and open 31 − 4 = 27; G67 opens,
so entries 65 + 1 = 66 and open 27 + 1 = 28. 38 + 28 = 66. Still open and still deferred, unchanged by this gate: G6, G13,
G14, G17's prop half, G19–G23, G28–G33, G44, G48, G49, G50, G51, G52, G53, G58, G60, G62, G63, `MODEL-1` and `UI-3`. **No
MVP-local override was added for any of them**, and the `G33` workaround class is untouched. **Next free: section `2au`, gap
`G68`; next free Teku decision 35.**

**The gate ships on DS `v2.13.0`** (`11349b8a9dccf682ce4b15e94ee1cd8c75e14f5a`, installed by name, `lint:linkage` PASS). It
builds Flow 5's amount screen, Network Fee sheet, summary, writer (`sendCrypto`) and the shared success page, and bumps the
schema to v4. See `CLAUDE.md`'s Gate 98 section for the build record. **The re-pin alone moved 0 baselines** (Phase A,
measured in a census copy); the feature added 40 and changed none.

### Closures (DS v2.13.0, DS Gate 97)

| gap | DS change | adopted |
|---|---|---|
| **G64** `SelectTransfer` caption inside a `FormField` | `SelectTransfer` gains `caption?: string` (a `<span id>`, never a `<label>`; its id appended to `aria-describedby`) | the amount field's token quantity |
| **G65** two-colour title | `HeaderDefault` gains `titleAccent?: string`, coloured by Decision 32's token | "Send **Ethereum**" |
| **G66** row with a sub-line and a trailing value | `Radio` gains `layout?: 'inline' \| 'row'`, `description`, `trailingLabel` | the Network Fee sheet |
| **G61** no `Logo` size fits the 20px flag slot | `LogoSize` gains `'fill'` (a height fill) | the token flag in the new screen |

**G61 IS CLOSED AT THE DS, AND FLOW 4's FLAG IS NOT RETROFITTED:** Flow 4's send screen keeps its `Logo size="xs"` workaround.
Say so wherever G61's closure is claimed for Flow 4.

### G67 — a deep-linked Select Token leaves the app on Back (opened, MVP, Gate 96 code)

| | |
|---|---|
| **where** | `src/flows/transfer/SelectTokenScreen.tsx` (Gate 96) |
| **what** | Opened by URL, Select Token replaces itself with `/transfer`; Back from there leaves the app (`about:blank`) instead of going Home, because the replaced entry no longer carries the "opened directly" key. Two Backs leave the app |
| **found by** | Phase A's B9 mutation proof (finding F-l) |
| **proposed fix** | MVP: replace with `/` when the entry is the first, or carry the key through the replace |
| **decision** | registered; not fixed here; the UI integration round |

### Decisions 33 and 34 (Teku, 6 Nov 2026, delegated to the review thread)

- **33 = A** — one well-formed address per network on each contact; the drawn 0x address stays. Basis: Coinbase's wallet API
  says an address is meaningful only with its network and its address-book entries carry one; Binance's entries are label,
  coin, address, network.
- **34 = D** — To reuses Flow 4's contact field (photo, name, address; a tap returns to the Crypto tab keeping the amount; no QR
  icon). A recorded divergence from `1266:14397`. Basis: address-poisoning research recommends named saved contacts; the DS
  `Field` has no read-only state. (Option E would have needed a DS read-only `Field` first.)

### Rulings recorded here

R96-17 (the 14 px Select Token scroll), R96-18 (B6's 400 ms focus window), R96-19 (N6's synthetic rows) — on no repo file
until this gate — and R98-1 … R98-12 (fee table, networks, schema v4, shared success page, detail rows, history, recents,
states and cost, no split, From's chevron, the 833 px summary, B4 / B9 strengthened). Details are in `CLAUDE.md`.

### Notes — not gaps

- **The drawn fee copy has no place for "estimated"**; the fee table is a committed constant (ETH as drawn). Recorded.
- **The summary's 833 px capture** is the 160 px shell bottom reserve again, accepted as R96-17 was.
- **`history.length` read 4 after header Back from the summary where it read 7 before** — unexplained, every outcome right;
  Phase B re-measures it.
- **29D resets every tester once on deploy** (the fingerprint is compared before migrating); `MIGRATIONS[3]` serves only a v3
  store carrying the new fingerprint.

### Nothing was removed from this register at this gate.

## 2au. Status at MVP Gate 99 (2026-11-07) — Flow 5 closed; no gap opened or closed; the Gate 96, Gate 97 DS and Gate 98 Phase B records

**THE TALLY DOES NOT MOVE.** **66 entries, 38 closed, 28 open; the highest number is G67.** Derived from §2at's 66 / 38 /
28: no gap opens and none closes at this gate. Still open and still deferred, unchanged: G6, G13, G14, G17's prop half,
G19–G23, G28–G33, G44, G48, G49, G50, G51, G52, G53, G58, G60, G62, G63, G67, `MODEL-1` and `UI-3`. **No MVP-local override
was added for any of them**, and the `G33` workaround class is untouched. **Next free: section `2av`, gap `G68`; next free
Teku decision 35.**

**The gate ships on DS `v2.13.0`**, unchanged (`11349b8a9dccf682ce4b15e94ee1cd8c75e14f5a`, `lint:linkage` PASS at this gate).
Gate 99 wrote Flow 5's completion record (`FLOW-5-COMPLETION.md`) and changed no code, no spec, no baseline and no config:
**492 PNGs, digest `efd3d4a8702196a5c77a840e7fcd666639eaeb676f1d55e5ff81ba5234e13535` before and after; `--list` 1576 tests in
50 files; `lint:tokens` 127 files, 4 exemptions; `SCHEMA_VERSION = 4`.** No suite was run (Markdown only).

### Walk note — not a gap

Teku walked Flow 5 on the live site at `main@a0264c9` on 7 Nov 2026 and reported **"all tests good"** [verified as his
words]. Whether that was on a real phone is **not stated**, so a real-phone walk of Flow 5 is still unconfirmed; the iOS
focus behaviour in G58 can only be seen on a device. Nothing was filed from the walk.

### Record gaps found between §2as, §2at and this gate (insert-only; earlier text is left as written)

- **R97-1 to R97-8 were in no MVP file; R97-9 and R97-10 are in no DS document.** The DS `CLAUDE.md` "Gate 97 DS" §0 table
  stops at R97-8; R97-9 (the `caption={undefined}` guard now compares each of the 28 pinned `SelectTransfer` paths with its
  v2.9.0 hash) and R97-10 (a test for the FormField `aria-label` arm) are in the DS commit message and in
  `D:\Claude\_handoffs\gate97-ds\fix\REPORT.md` only. The DS `CHANGELOG.md` v2.13.0 entry and the DS `CLAUDE.md` §4 read
  "1,004 to 1,047"; the tag carries **1,048 in 77 files** (caption 16). All ten are reproduced in `FLOW-5-COMPLETION.md` §5.2.
- **`history.length` "7 → 4" is explained.** §2at's "Notes" call it unexplained and promise a Phase B re-measure. Phase B
  (`D:\Claude\_handoffs\gate98-phaseB\REPORT.md` §2) measured it: the length is 4 at the fee sheet, 4 at the summary and 4
  after both Backs, sampled at 0 / 50 / 200 / 800 ms; Phase A's helper wrote every reading under a fixed key and ran
  `toSummary` twice on one page, so 7 and 4 came from two different sequences. Replaying Phase A's script verbatim gave the
  same 6 / 7 / 7 / 4; one clean sequence gave 3 / 4 / 4 / 4. **A script artefact; nothing to register.**
- **`src/data/cryptoNetworks.ts:10` still says the sheet carries "Estimated network fee".** Nothing under
  `src/flows/transfer` does; R98-1 records that the drawn copy has no place for it. A stale source comment, not touched here.
- **The Gate 96 mutation count.** The thread said "35 proved plus 2 NCs"; the fix session could reach 33 proved plus 2
  negative controls, and the Gate 96 commit message says 33.
- **§2at is dated 2026-11-06; the Gate 98 commit and tag are dated 2026-11-07.** **§2as said "next free Teku decision 32";**
  DS Gate 97 used 32A the same day (Teku, 4 Nov 2026), and §2at corrected the next free number to 35.
- **`FLOW-4-COMPLETION.md` §12 said a crypto review shows "what Figma does not draw".** Figma draws it (the Network Fee sheet
  and the grown summary, Gate 96 Phase A §2).
- **The Phase B records for Gates 96, 97 DS and 98 were on no file** (as Gates 93 and 94's were until §2ar). They are
  condensed below.

### The Gate 96 Phase B record (4 Nov 2026), condensed from its reports [reported]

Sources: `D:\Claude\_handoffs\gate96-phaseB\REPORT.md` and `gate96-fix\REPORT.md`. Premises held: HEAD `8cab71a9…`, 54 staged
paths (40 A, 14 M), 36 PNGs, digest `83e525984a902b60ce84b77560c0149461f2ac581dc17a3aee1bc8fe012d7fc9` in both its forms.
**Live checks:** after a failed Next, focus lands on the first token option — no ring after a mouse click or a touch tap,
a `solid 2px rgb(4,110,255)` ring under Tab+Enter (R96-15, as Gate 89-B requires); the invalid-state 14 px scroll is real
(826 against 812 at 375×812, plain and selected states 812, 430×932 none) — the message (top 560, bottom 576) and the Next
button (top 608, bottom 650) are fully inside the viewport (R96-17). **Mutation run (Gate 94's driver, copied):** the
negative control (an equivalent edit) passed and reported NO PROOF; M7 and M12a were refused at the typecheck and redone as
M7r and M12ar; **M9b and M9c SURVIVED the whole of `crypto-transfer.spec.ts`** — B6 asserted focus with a retrying matcher
that returns the instant the element is focused, so a handler that dropped focus 50 or 250 ms later passed — and **M13b**
survived as an equivalent mutant over this seed (the three Bank recipients with ledger rows are already the first three, in
order; M13c, the mutation of N6's actual claim, was proved). The session stopped per its own rule. **The fix session** edited
only `e2e/crypto-transfer.spec.ts` (+48/−0): B6 gained a document-level `focusout` counter, a 400 ms window and a second
`toBeFocused()` (R96-18), and N6 was added on synthetic rows (R96-19); M9a/M9b/M9c and M13b were then caught, and Phase B's
re-run against the staged tree caught M9b and M13b again. **33 proved plus 2 negative controls.** **Three clean runs of the
staged tree: 1475 passed / 0 failed each, 58.3 / 56.1 / 55.0 minutes, npm exit 0, 0 `writing actual`, digest unchanged.**
Process findings: the driver's failing-line regex missed 3-digit padded frames; no saved copy of the fix session's final
spec existed, so the closing session compared the staged blob with the working copy instead.

### The Gate 97 DS Phase B record (5 Nov 2026), condensed from its report [reported]

Source: `D:\Claude\_handoffs\gate97-ds\phaseB\REPORT.md` (final index tree `c2e587a31aaf2d147cebad584a2e5965572ff96f`). The
first pass found **C6i**: the caption file's guard compared `caption={undefined}` with an omitted `caption` — the same value in
JavaScript — so it could not fail. R97-9 and R97-10 fixed it before the commit, in that one test file; the fix is recorded in
the DS commit message. **Re-pin (independent):** of 339 existing render paths, 0 moved in markup and 0 of 678 light and dark
computed rows moved; 17 new-prop cases (34 rows) moved as expected. **Live focus check:** in `Radio layout="row"` the ring
surrounds the whole 343×56 row under Tab and the arrow keys, and not after a mouse click or a touch tap, in either theme.
**Mutation run:** 51 PROOF, two negative controls (NO PROOF, as required), **R12f** survived its target and was killed by its
whole file (the native `required` attribute is mirrored by `aria-required`), C6i closed. **Three clean `npm test` runs:
1,048 passed in 77 files each**; `tsc -b` 0; `build:lib` `dist/index.js` 5,616,326 B, `dist/index.css` 159,960 B. The first
final-session prompt was wrong about one thing: the index still held the old caption-test blob.

### The Gate 98 Phase B record (7 Nov 2026), condensed from its report [reported]

Source: `D:\Claude\_handoffs\gate98-phaseB\REPORT.md`. Premises held: HEAD `16c94347…`, 68 staged paths (44 A, 24 M), 40
PNGs, 1576 tests in 50 files, digest `efd3d4a8…3e13535` in both its forms, `lint:tokens` 127 files / 4 exemptions,
`lint:linkage` PASS on v2.13.0, `build:package` entry 5,994,986 and CSS 202,882 (0 `modulepreload`). **Live check (Chromium,
375×812, DPR 2):** Next `{ fee: true }`, OK `{ fee: false, summary: true }` replacing, Back from the summary — header and
device — to the editable amount, Transfer crypto replacing to the success page, Back from success to Select Token, a reload
anywhere on the amount screen to the Crypto tab; the fee sheet opens with the close control focused and unringed, no ring
after a mouse or touch press, the whole row ringed under Tab and the arrows; the summary's "Transfer crypto" at 631–673 of 812
(R98-11); the accent `rgb(3, 88, 204)` light and `rgb(104, 168, 255)` dark; the chip mark 20×20. **Mutation run:** the
syntax-error control REFUSED, the equivalent-change control passed, **18 of 18 proved**, each landing on its Phase A spec
line and restored SHA-identical. **Three clean runs of the staged tree: 1576 passed / 0 failed each, 61.5 / 65.2 / 58.9
minutes by wall clock, npm exit 0, 0 `writing actual`, digest unchanged.** The known `section-headers` mount-timing flake did
not appear.

### Nothing was removed from this register at this gate.

## 2av. Status at MVP Gate 101 (2026-11-09) — Flow 6 part 1: add a new bank recipient; DS v2.14.0; G68 and G69 entered closed; G70 and G71 opened; Decisions 35–38

**THE TALLY MOVES BY FOUR: TWO GAPS ARE ENTERED CLOSED AND TWO ARE OPENED.** **70 entries, 40 closed, 30 open; the highest number
is G71.** Derived from §2au's 66 / 38 / 28: G68 and G69 are entered closed by DS v2.14.0 (+2 entries, +2 closed), and G70 and G71
are opened (+2 entries, +2 open). 66 + 4 = 70; 38 + 2 = 40; 28 + 2 = 30; 40 + 30 = 70. **The 28 is carried, not re-derived:** the
register has no per-entry status table, and the prose "still open" lists in §2au and earlier omit entries (G8, G11, G12 and G34
among them) whose latest status was not re-traced here, so the open count cannot be rebuilt from the listing alone. The chain from
§2au is what is used. Still open and still deferred, unchanged by this gate: G6, G13, G14, G17's prop half, G19–G23, G28–G33, G44,
G48, G49, G50, G51, G52, G53, G58, G60, G62, G63, G67, `MODEL-1` and `UI-3`. **No MVP-local override was added for any of them**,
and the `G33` workaround class is untouched. **Next free: section `2aw`, gap `G72`; next free Teku decision 39.**

**The gate ships on DS `v2.14.0`** (`723b02f117249a983bdf0795a6f5ecf4d4fb9061`, tag object `970afab37be2fa22945bf31e8f2a881742c8bf18`,
installed from the lockfile by `npm ci`, `lint:linkage` PASS). It builds the add-a-new-bank-recipient flow, a new `placeholder`
`TransactionLogo`, schema v5 and the reader merge; see `CLAUDE.md`'s Gate 101 section for the build record. **The re-pin alone moved
0 baselines** (Phase A2, measured in a census copy: 1576 passed / 0 failed, all 492 baselines byte-identical); the feature added 44
and changed none.

### Closures (DS v2.14.0)

- **G68 — CLOSED by DS v2.14.0 `Banner`.** Flow 6's red "Warning / High-Risk Transfer" block (`801:4359`) binds `surface/error/default`
  and `text/on-color/heading`, and before v2.14.0 no DS component painted it (`InlineMessage` tones were `neutral | warning | ai`).
  `Banner` (`tone: 'error'`, `title`, `description`) now does. **Not adopted in this gate; Gate 103 uses it.**
- **G69 — CLOSED by DS v2.14.0 `Field.error` / `helper` / `ariaDescribedBy`.** Before v2.14.0 a bare floating-label `Field` could not
  carry an accessible message: it read `aria-describedby` and `aria-invalid` only from the internal `FormFieldContext`, and a
  `FormField` moves the label out of the box. v2.14.0's `Field` renders its own `FieldMessage` 4 px below the box, wired by
  `aria-describedby`, with `aria-invalid` on error (R102-1); `error` does not repaint the box, so `isInvalid` is passed with it
  (R102-9). **Adopted on the Account Number row.**

### Opened

- **G70 — OPEN, DS round, pre-existing.** A labelled `Field` renders 60 px against Figma's 58 (`1266:14387` draws the two `Field`s at
  343×58 and the five `Select`s at 343×54). Not caused by this gate; not overridden.
- **G71 — OPEN, paused (opened by R101-9).** The new-recipient form collects Account Type, Transfer Type, Recipient Reference and
  Other Payment Details, validates them, and **does not carry them onto the transaction**: the stored record is
  `id, name, kind, accountNo, bankCode, mark, addedAt`, and nothing reads the four. Real apps carry the reference with the transfer,
  so a typed Other Payment Details (40 characters) is discarded on save. Not built because nothing reads it yet and a writer never
  lands before its caller. Where it lives (the review sheet, the transaction row and its detail sheet) is decided when the Flow 6
  record is written, or in the retrofit session.

### Decisions 35–38 (Teku, delegated to the review thread after research, 7 Nov 2026)

**35** the high-risk rule (first payment to a user-added payee AND an account under 30 days OR under 10 transactions OR an amount
above any previous payment to another party; the reasons listed are only those that fired). **36** honest copy, no "AI" claim for a
rule (FTC guidance on AI claims). **37** the shield image ships as drawn. **38 = A** the field-error line is DS-first (shipped in
v2.14.0). Gate 101 supplies 35's data (the directory's age and count, `userRecipients` membership) and builds no part of the alert.
**Decision 35 (c) derivation (R101-13), for Gate 103:** count every outflow (`amount < 0`) except rows with a `goalId`, by MYR
magnitude, crypto included; credits never count. Over today's seed that is **RM 2,647.67** (`txn-ikea-0815`, IKEA, 15 Aug 2025),
whichever way goals and crypto are treated, so the drawn RM 10,000 to Gunther fires (c) as well as (a) and (b).

### Rulings R101-1 to R101-13 (review thread, 9 Nov 2026; overturnable)

R101-1 one route `/transfer/new`, each step its own history entry; Next saves, pops to the first step and replaces it with the amount
screen. R101-2 a field whose value came from an earlier step returns to that step. R101-3 digits only, 5 to 19. R101-4 duplicate
wording "This account is already in your recipients." (Monzo's payee rework shows an error when a user adds a duplicate account to
a different payee, which closes the citation gap Phase A2 recorded). R101-5 option lists; unavailable options (Credit Card,
Loan/Financing, IBG) raise "Coming soon.", and every Recipient Reference preset is selectable. R101-6 a never-paid saved recipient
ranks by `addedAt`. R101-7 Other Payment Details 40 characters. R101-8 the pickers are the Gate 74-B pattern on a page. R101-9 the
four choices are not stored (G71). R101-10 every step starts at the top. R101-11 a "Coming soon." is dismissed when the step
changes. **R101-12** the six existing-test edits are accepted: four `SCHEMA_VERSION` 4 -> 5 assertions and `transfer.spec.ts` B10 /
B11 (the original stop clause was the thread's error: unsatisfiable given what the prompt required). R101-13 as above.

### Notes

- **The bank list.** 37 banks from UOB Malaysia's participating-bank table (read 9 Nov 2026, undated); Bangkok Bank is kept as drawn
  although the table gives it no DuitNow code, and Bank Muamalat is inserted alphabetically (a participant Figma omits). Both are
  recorded divergences.
- **The overlay count command is stale** (60 on the base where the record says 70, since Gate 98 spread ten states in); use the
  section-header sweep's counts, `37 + 8 + 78 + 11 = 134`.
- **Measured:** `--list` 1679 tests in 51 files; 536 PNGs, digest `7ab73ce5d4ee6bb6f49faf4c412dde683ebf807fb731b54c45b6fd33f0302f7d`
  (the 492 old ones still `efd3d4a8702196a5c77a840e7fcd666639eaeb676f1d55e5ff81ba5234e13535`); Phase A2's full suite 1679 passed /
  0 failed; 23 of 23 mutations proved, the negative control refused; `build:package` entry 6,007,236 bytes, CSS 204,728.

### Nothing was removed from this register at this gate.

## 2aw. Status at MVP Gate 103 (2026-11-13) — Flow 6 part 2: the high-risk transfer alert; DS v2.15.0; G72–G74 entered (DS Gate 104's findings); Decision 39 recorded

**The pin moved `v2.14.0` -> `v2.15.0` (`ecefba210dbec3aee6ad7db36500f68133819c46`) and moved 0 baselines.** v2.15.0
(DS Gate 104) added `Icon size="xxxl"` (56), `Avatar size="xl"` (56; placeholder glyph 32) and made
`Link size="m" weight="semibold"` render 12 / 600. The alert uses all three. The first Phase A's draft G72 / G73 (no 56 px
`Icon` / `Avatar`) are VOID — v2.15.0 closed them before they were entered.

**Decision 39 = D (Teku, 11 Nov 2026):** the drawn sizes come from the DS first. Shipped in v2.15.0. **Next free Teku
decision: 40.**

### Entered at this gate — DS Gate 104's recorded findings, all OPEN, DS round

- **G72 — OPEN.** The `Avatar` placeholder silhouette differs from Figma's at every size.
- **G73 — OPEN.** The initials `Avatar`'s border sits outside its box, so it renders size + 2 px.
- **G74 — OPEN.** Figma's initials surface is transparent; the code paints it white (light) / black (dark).

### This gate's own findings — none opened

- **The alert's three views cap to the `Modal`'s own box (R103-19).** `.mn-modal__card` has no `max-height` (G33), so the
  education card (790 tall at 375 wide) overflowed the 780 px padded box at 375 × 812 (y 11–801), and at 375 × 667 the
  education (790) and warning (710) cards pushed their buttons off screen. The fix is the receipt viewer's scoped G33
  workaround (`.mvp-risk-modal .mn-modal__card { max-height: 100% }` and `.mn-modal__content { min-height: 0; overflow-y:
  auto }`): the content scrolls, the ✕ and the footer stay (Material pins title and buttons when dialog content
  scrolls). Removed with the receipt viewer's pair at the re-pin after the DS closes G33; the class stays while
  `e2e/harness.ts` selects through it. **`min-height: 0` is redundant** next to `overflow-y: auto` (a flex item with a
  non-visible overflow already has an automatic minimum of 0; mutation M45b); the receipt viewer's comment calling it
  load-bearing is wrong for the same reason, not touched.
- **A scroll container re-rasters antialiased edges even when nothing scrolls.** Capping all three views moved 20 of
  the alert's 24 baselines (±1–2 on the Details box corners; the education's text changed antialiasing mode).
- **The 2 px scroll surplus on the education content was the 997 line, not the shield.** 14 px type in a 16 px line box:
  Poppins' glyph box hangs 2 px below the content box and counts as scrollable overflow; `overflow: clip` on that line
  removes it pixel-identically (`overflow-clip-margin` does not). The shield's separate 1 px overhang is framed out
  by a clipped 82 × 80 slot (`overflow: clip` is not a scroll container, so the slot also needs `min-height: 0` or it
  is 81 tall).
- **No white outline on the shield in dark** — measured (Phase A2 §3); nothing to enter.
- **The warning card is 710 tall against Figma's 664** (the decided copy has four Details lines where Figma draws three;
  two wrap at 375) and every alert footer is 140 against 152 (G28). Divergences, recorded.

### Rulings (overturnable)

R100-6 to R100-9, R102-8 and R103-1 to R103-11 as ruled 11 Nov; R103-12 to R103-17 proposed by the Gate 103 Phase A2
report and taken at the build; **R103-18 withdrawn, replaced by R103-19** (the review thread, 13 Nov: cap all three
views to the `Modal`'s box, content scrolls, ✕ and buttons stay; condition (1): nothing in the education content may
extend past the content box, the visible art within 0.5 px of Figma's framing, the PNG untouched).

**Tally: unchanged except G72–G74 entered OPEN.** Highest number G74; next free G75.

## 2ax. Status at MVP Gate 105 (2026-11-15) — Flow 6 closed; G75 opened; G71 investigated, Decision 40 = B (stays OPEN until Gate 106); corrections to the record

**The tally moves by one: G75 is opened.** Chained from §2av's 70 / 40 / 30 (G72–G74 entered OPEN at §2aw: 73 / 40 / 33):
**74 entries, 40 closed, 34 open; the highest number is G75.** The open count is chained, not re-derived (the §2av caveat
still applies; the register-tally audit is the hygiene round's). **Next free: section `2ay`, gap `G76`; next free Teku
decision 41** (Decision 40 = B is G71's, below). Gate 105 wrote documents only: `FLOW-6-COMPLETION.md` (new), `CLAUDE.md` and this section.
No file under `src/`, `e2e/` or `public/` changed; 560 baselines, digest
`63fe1401c56717b4a918cab1302c436038ffcad8bc8da57a3a79b6adcc39ba80`; `--list` 1746 tests in 52 files; DS `v2.15.0`.

### Opened

- **G75 — OPEN, UI integration round. The "Demo data restored." notice stays on screen after leaving Settings and sits
  over the lower half of "+ New recipient"** (button y 596–646, toast y 612–652 at 375 × 812), so a tap at the button's
  centre is intercepted until the toast's × is pressed [reported, Gate 103 Phase B §6]. Owner, re-derived at Gate 105:
  the notice kind `reset-done` (`src/shell/notices.ts:96`, Gate 87), raised by `src/settings/SettingsScreen.tsx:82` after
  Reset data and drawn by `src/shell/NoticeHost.tsx`; `AppShell.tsx:37-39` dismisses only the `coming-soon` kind on a
  route change, so `reset-done` follows the user (Gate 87: no timer, like every toast here). **Decision: solution
  concluded, fix put off** — the UI integration round decides whether `reset-done` clears on a route change like
  `coming-soon`, takes a timer, or stays and lifts clear of in-page controls.

### G71 — investigated at Gate 105; Decision 40 = B; stays OPEN until Gate 106

The form collects Account Type, Transfer Type, Recipient Reference and Other Payment Details, validates them, and
discards them at save (R101-9). Gate 105 read, read-only:

- **Figma** (case study `v9MI8jxTaXiJA234Hkanlf`, remote connector; `figma-local` refused): **no frame after the form
  draws a reference or payment-details row.** Flow 6 `1266:14356` holds seven frames (`1266:14382`–`14388`); only
  `1266:14387` (the form) draws "Recipient Reference" and "Other Payment Details ( Optional )". `1266:14388` (the amount
  screen), `1266:14382`, `1266:14383` and `1266:14384` (the alert) draw none. Flow 4's section `1266:14389` holds four
  frames (`1266:14390`–`14393`) and draws no review and no success screen. The transaction-detail frame `1266:14278`
  draws Date & Time, Category, Payment Method and an "Add a note" field (`I1266:14278;1029:9930`, G52) — a note, not a
  reference.
- **Code:** the stored `UserRecipient` is `id, name, kind, accountNo, bankCode, mark, addedAt`; the draft
  (`NewRecipientDraft`, `transferDraft.tsx:43`) holds the four values until the flow ends. The review sheet prints To,
  From and Your new balance; the bank success page prints From, To and Date; the detail sheet's **"Reference" row is
  Monarch's own `MNRC…` bank reference** (Gate 81, `transactionReference`), a different thing from the form's
  "Recipient Reference".
- **Real world:** Malaysian banks treat the recipient reference as **per transfer and shown to the payee** — BNP
  Paribas Malaysia lists "Recipient Reference (Mandatory)" and "Other Payment Details (Optional)" as fields that appear on
  the payee's statement; CIMB describes it as a note the recipient sees in their bank statement, entered when you make a
  transfer; HSBC Malaysia raised the DuitNow recipient-reference field to 140 characters from 21 March 2021. So a reference
  belongs on a transfer, not on a payee — R101-7's 40 characters (Standard Chartered) is the shorter of two documented
  limits.
- **Options with costs** are in `D:\Claude\_handoffs\gate105\REPORT.md` §4: leave it discarded and record why; carry it
  onto the first send's ledger row (schema v6); a per-transfer field on Flow 4's amount screen pre-filled from the payee;
  or remove the fields from the form.
- **Decision 40 = B, delegated** (Teku's standing Flow 6 delegation of 7 Nov 2026, applied by the review thread 15 Nov
  2026). The Recipient Reference and Other Payment Details typed on the new-recipient form are carried onto that first
  send's ledger row, and shown on the review sheet and the detail sheet only when present. The rows are labelled
  "Recipient Reference" and "Other Payment Details", kept distinct from the detail sheet's existing "Reference" row
  (Monarch's `MNRC…` bank reference). Account Type and Transfer Type stay discarded (one working option each).
  - **Basis:** the Gate 105 report §4.3 (CIMB, BNP Paribas Malaysia, HSBC Malaysia: a per-transfer reference shown to
    the payee); it uses only drawn inputs; 0 existing baselines move; no tester reset.
  - **Rejected:** A (the form keeps asking for something it discards), C (needs an undrawn field on a drawn screen,
    which is Teku's call), D (overrides the drawing).
  - **Recorded divergence:** a second payment has no reference entry, because Figma draws none; a drawn field would be
    Teku's call.
  - **Implementation: Gate 106** (schema v6, `MIGRATIONS[5]`). **G71 stays OPEN until Gate 106 closes.** Next free Teku
    decision: 41.

### Corrections to the record (history is not rewritten; the correction lives here)

- **`mvp-gate103`'s tag message carries only its first line** ("MVP Gate 103 — Flow 6 part 2: the high-risk transfer
  alert on DS v2.15.0."). Sourcetree's tag box dropped the pasted second line, so `close-check.sh tag` printed FAIL on the
  message [verified 14 Nov]. The tag stays as published. From Gate 105 on, the tag message is one line.
- **`close-check.sh` went silent, it did not die.** Teku's MinTTY runs (Gate 101 `commit`; Gate 103 `staged` and
  `commit`) ended right after the last check before the baseline PNG count and digest, with no final line, while the
  same scripts passed in the Phase B shells [verified 14 Nov]. At Gate 105 the Gate 103 script was re-run read-only in
  Git for Windows' own MinTTY 3.8.2 (bash 5.3.9), with `--login -i`, with `LC_ALL=C` and with an ISO-8859-1 locale: **it
  reached its final line every time, in 74–96 s**. The digest step alone is a loop of one `git`, one `sha256sum` and one
  `cut` per PNG — **1,680 child processes, 51–80 s with no output**. Stopping the script from outside in that window
  (`timeout -s INT` and `-s HUP`) reproduces the reported output exactly: the last line is the check before the digest
  and there is no final line. What stopped Teku's runs (Ctrl+C, closing the window, or something else) is not
  established. Gate 105's script computes the digest in one `node` process with one `git cat-file --batch`, prints a
  progress line before it, and has an `EXIT` trap that prints `STOP - script ended early after: <last check>`.
- **The receipt viewer's G33 comment (`finance.css`) calls `min-height: 0` load-bearing**; Gate 103's M45b shows it is
  redundant beside `overflow-y: auto`. Hygiene round; not edited.
- **Gate 103 Phase B's walk-text corrections:** "Total Balance" exists nowhere in `src/` or `e2e/` (Home shows "Hi,
  Margaret" and the Main card); the "Demo data restored." toast must be dismissed before tapping "+ New recipient"
  (G75); after Cancel Transfer the next payee is reached through the **To** field; the step-15 reset starts by going
  back to Home (the picker has no Settings avatar).
- **Gate 100** (the Flow 6 investigation, 7 Nov 2026, no commit) is named in no record before `FLOW-6-COMPLETION.md`.
- **R100-5, R100-10 and R103-11 had no wording on any file before Gate 105.** Their wording is carried from the review
  thread here and in `FLOW-6-COMPLETION.md` §5.3:
  - **R100-5** [carried: review thread, wording as held 14 Nov; date not recorded]: Crypto "+ New recipient" and Scan QR
    stay "Coming soon." (undrawn; scope rule).
  - **R100-10** [carried: review thread, wording as held 14 Nov; date not recorded]: the sequence, amended after Gate
    101's first Phase A stopped: 101 → 102 DS → 101 restart → 103 → 104. **Superseded:** DS Gate 104 took the number 104,
    and the record became Gate 105.
  - **R103-11** [carried: review thread, wording as held 14 Nov; ruled 11 Nov]: headlines by what fired, an account
    headline winning over (c): (a) + (b) "New Account with low activity. Possible Scam." (drawn); (a) only "Newly opened
    account. Possible Scam."; (b) only "Account with low activity. Possible Scam."; (c) only "Unusually large first
    payment. Possible Scam.". It matches the shipped copy (`src/flows/transfer/riskCopy.ts:16-19`).
- **Gate 101's date: built 9 Nov 2026, committed and tagged 11 Nov 2026.** §2av is headed 2026-11-09, the build date;
  the `mvp-gate101` commit and tag are dated 2026-11-11 (Phase B ran on the 10th–11th).
- **Four orphan pack indexes** (`.git/objects/pack/*.idx` with no `.pack`) make `git count-objects` print warnings;
  harmless to every read, not touched.

### The Flow 6 tally

Flow 6 entered G68 and G69 closed (v2.14.0), opened G70 and G71, entered G72–G74 open (DS Gate 104's findings) and
opened G75: **8 entries, 2 closed, 6 open.** Decisions 35–40 (Teku, delegated; 40 applied by the review thread).
**Next free: gap G76, Teku decision 41.**

### Nothing was removed from this register at this gate.
## 2ay. Status at MVP Gate 106 (2026-11-17) — G71 closed by Decision 40 = B; a correction to the Gate 105 commit

**The tally moves by one: G71 is closed; at R106-9 G76 is opened.** Chained from §2ax's 74 / 40 / 34: **75 entries, 41 closed,
34 open; the highest number is G76.** The open count is chained, not re-derived (the §2av caveat still applies).
**Next free: section `2az`, gap `G77`, Teku decision 41.**

### Closed

- **G71 — CLOSED by Gate 106 (Decision 40 = B).** The Recipient Reference and Other Payment Details typed on the
  new-recipient form now travel onto the ledger row of that recipient's first send, made in the same journey. What
  shipped:
  - **The row field:** `Transaction.transferDetails?: { recipientReference, otherPaymentDetails? }` — ONE optional
    object (the Gate 77 / `crypto` shape), so a note without a reference is unrepresentable. `recipientReference` is a
    `REFERENCE_OPTIONS` id (presets only, R101-5); `otherPaymentDetails` is the typed text, trimmed, 1–40 characters
    (R101-7), and absent — never an empty string — when nothing was typed.
  - **Schema v6:** `SCHEMA_VERSION = 6`; `MIGRATIONS[5]` is the identity; `isStoredTransaction` validates the object
    (`isTransferDetails`). No collection, seed or constant moved, so `seedFingerprint()` is unchanged
    (`047c16cbf5461b`) and **no tester is reset**; `DB_VERSION` does not move.
  - **The draft:** `TransferDraft.firstSend: { recipientId, details } | null`, set by `saveNewRecipient` in the SAME
    update that empties `newRecipient` (it replaced Gate 101's `clearNewRecipient`). The amount screen reads it only
    for that recipient; `clear()` after a send and the leave-`/transfer*` reset empty it. Not stored: a reload drops it,
    and that send carries none (stated and tested).
  - **The write path:** `buildSend` takes optional `details` and adds the key only when given; a sibling pure check,
    `transferDetailsProblem(row, userRecipients, transactions)`, runs beside `sendRowProblem` in `sendMoney` before any
    setter (R89-8): the details ride only on a Fund Transfer to a user-added recipient's first payment, with a preset
    reference and a note inside the cap.
  - **The two sheets (undrawn):** Flow 4's review sheet shows "Recipient Reference" and, when present, "Other Payment
    Details" between From and Your new balance. The detail sheet shows them after Payment Method on a purchase (a
    business send, 22A) — with an empty glyph slot so the label column holds — and before Monarch's own `MNRC…`
    "Reference" row on a transfer (a person send). Never labelled "Reference". A long note wraps; it is never truncated.
  - **Not carried:** onto a second payment, a send to a seeded recipient, a send to a different recipient in the same
    journey, a crypto send, or a send after a reload or after leaving `/transfer*`. Not on the success page (Decision 40
    names the two sheets only). Account Type and Transfer Type stay discarded.
  - **Recorded divergence (unchanged from Decision 40):** a second payment has no reference entry, because Figma draws
    none.

### Opened

- **G76 — OPEN, retrofit session (opened by R106-9, 18 Nov 2026).** `sendRowProblem`'s call in `sendMoney` has never had a
  skip-mutation proof — the M12 shape, in which the check is never run — for bank sends (Gate 93), and `cryptoSendProblem`'s call
  in `sendCrypto` (Gate 98) likewise. Gate 106's Phase B found the same hole for `transferDetailsProblem` and closed it with B10
  (a real two-tab path reaches that guard); the older guards were never mutated this way, and no accepted-survivor record exists
  for them. **Decision: solution concluded, fix put off** — the retrofit session finds a real path to each guard, or records it as an
  accepted equivalent survivor, and writes the proof.

### Rulings R106-1 to R106-8 (17 Nov 2026 — the review thread, under Teku's Flow 6 delegation; overturnable)

Made after Phase A, in answer to its open questions; applied by the build session, which proved the census diff
byte-for-byte and then made the one move in R106-7.

- **R106-1** `Transaction.transferDetails?: { recipientReference: string; otherPaymentDetails?: string }`. The reference is
  stored as the preset id and printed through `optionLabel`; an empty note is absent, never `''`. **A label change is safe.
  Removing or renaming a preset id later needs a schema migration** — stored rows would otherwise fail
  `isTransferDetails` and the whole snapshot would be quarantined.
- **R106-2** `TransferDraft.firstSend: { recipientId, details } | null`, set by `saveNewRecipient` (which replaced Gate 101's
  `clearNewRecipient`), read only for the matching recipient, and emptied after any send and on leaving `/transfer*`. A reload
  drops it — the Gate 85 standard for an unsent draft (test B7).
- **R106-3** a sibling pure check `transferDetailsProblem(row, userRecipients, transactions)`, called in `sendMoney` beside
  `sendRowProblem` before any setter (R89-8). `buildSend` adds the key only when details are given, so every other send is
  the Gate 93 row byte for byte. **M12 (`sendMoney` skips the check) may survive only if Phase B finds the `sendRowProblem`
  precedent on disk; otherwise it is a finding.**
- **R106-4** schema v6; `MIGRATIONS[5]` is the identity; `isStoredTransaction` gains `optional(isTransferDetails)`;
  `seedFingerprint` stays `047c16cbf5461b` (no tester reset); `DB_VERSION` stays 1.
- **R106-5** placement (undrawn, so Claude's): review sheet between From and "Your new balance"; purchase body after Payment
  Method, with an empty 20 px glyph slot so the labels line up with Date / Category / Payment Method; transfer body before the
  `MNRC` "Reference" row, never merged. **The note wraps** (three lines at 375 on the purchase body is accepted): real banking
  apps wrap long values and keep labels on one line.
- **R106-6** three walk states (`payee-review`, `payee-purchase`, `payee-transfer`), 12 new baselines; the review state
  settles on `.mn-header-default__title`.
- **R106-7** move `src/flows/transfer/newRecipientOptions.ts` to `src/data/newRecipientOptions.ts`. The persistence layer
  (`schema.ts`) and `derive.ts` must not import from a UI flow folder; the module is data-only. **Done at the build:** the
  content is byte-identical (sha256 `e61831e6529c2089b52fdd3608b36c0eddbead6c5d50c04ddb22b9f26d538a7f`, 3,778 bytes, no
  imports); only the import specifier changed in six files — `src/data/derive.ts`, `src/persistence/schema.ts`,
  `TransactionDetailSheet.tsx`, `NewRecipientScreen.tsx`, `ReviewTransferSheet.tsx` and `e2e/payee-details.spec.ts`. The
  Gate 101 and Gate 105 records name the old path and are left as written. Git may report the move as a rename.
- **R106-8** the success page does not show the details (Decision 40 names the review and detail sheets only).
- **R106-9** (18 Nov 2026 — the review thread, under Teku's Flow 6 delegation; overturnable) **M12 was a finding, and the
  house rule applies: a survivor is fixed before the commit, test-only, when a real path reaches the guard.** The real path is
  the two-tab stale draft (below). B10 proves the guard; **M12 now PROVES.**

**Gate 101's M13 mutation names `clearNewRecipient`, which no longer exists** (`saveNewRecipient` replaced it): its needle,
`draft.clearNewRecipient()` then `setSavedId(recipient.id)` then `navigate(-2)`, no longer matches
`NewRecipientScreen.tsx` (lines 252–257 now read `draft.saveNewRecipient({…})`). A later re-run of Gate 101's mutation set
must adapt that one needle; its claim (B2 — Back and the To field land on the picker, never on a live form) is unchanged.

### M12 — the two-tab stale draft, fixed before the commit (R106-9, 18 Nov 2026)

Gate 106 Phase B found that skipping `transferDetailsProblem` in `sendMoney` (M12) survived the whole of
`e2e/payee-details.spec.ts`: N3 tests the check directly, and the browser tests can only build valid first sends, so no test
reached the guard at the place it is called. **The path that does reach it, measured through the app's own controls:** Tab A adds
Gunther Cenperk (Affin, `6451352078`) and stops on his amount screen, so its draft holds the form's details. Tab B, in the same
browser context (the same IndexedDB and BroadcastChannel), pays Gunther his first payment. Tab A hears the write and re-hydrates
(`rehydrated` in the persistence log), so its ledger now names Gunther — but the draft is not stored, so it still carries the
details. Tab A then shows no high-risk warning (it is no longer a first payment), goes straight to the review (still listing the
stale Recipient Reference and Other Payment Details), and **Transfer now** sends a row that carries `transferDetails` to a
recipient who already has a payment.

**What Tab A did at the refusal, as first measured: it stayed up, silently.** `sendMoney` throws `sendMoney: txn-send-… a second
payment…` at the call site, before any setter, inside the button's click handler. A throw in an event handler is not a render
error, so there was no crash and no blank screen — but there was also **no message**: the review sheet stayed open on the same
history entry, the draft was not cleared, no success page appeared, and the only trace was one uncaught page error. Nothing is
written: the store holds exactly one Gunther send, Tab B's, with no `transferDetails` (Tab B's draft was empty). **Fixed now
(R106-10, below).**

**B10 (`e2e/payee-details.spec.ts`, one test, no baseline)** drives exactly that sequence. It asserts the review shows the stale
rows, that the click raises one page error matching `sendMoney: txn-send-.* a second payment`, that the stored transactions hold
one Gunther send (the other tab's, RM 10.00, no details) and none for Tab A's RM 20.00, and — since R106-10 — that the user is
told (below). **M12** (`transferDetailsProblem` never runs in `sendMoney`) **PROVED** against B10. Against the first B10 it
failed at `expect.poll(() => errors.length).toBe(1)` (`Expected: 1 / Received: 0`); against the final B10 it fails at the
notice assertion (spec line 483, `toContainText` "That transfer wasn't sent") because the refusal never happens. The negative
control, a syntax error in `derive.ts`, was refused (the mutated tree does not typecheck). **The suite is 1784 tests in 53
files** after B10 (Phase B's 1783 plus one); R106-10 added no test.

**R106-10 — the refusal is visible (18 Nov 2026, "Fix it now", the user's answer in the session; the first instruction to change `src/`
in this fix).** `SendScreen.confirm` wraps `sendMoney` in a `try`; on a refusal it logs `console.warn('Transfer refused:', …)`
(so a real bug is not hidden), raises a new shell notice `'send-refused'` — "That transfer wasn't sent / Something changed
since you opened it. Nothing was sent. Enter the amount to try again." (warning, `role="status"`; undesigned, the copy is
Claude's), **clears the stale draft** and goes back one step, which closes the review so the message is not behind the
modal. Clearing is deliberate: the carried details would be refused again on every retry, so keeping the draft would loop.
`AppShell`'s existing route-change effect now dismisses `'send-refused'` as well as `'coming-soon'`: the message belongs to
the screen it was raised over. B10 asserts the notice and its copy, the closed review, no uncaught page error, the logged
refusal, the empty amount field, one stored send, and that going back dismisses the notice. Five further mutations each PROVE
against it (no notice; the draft kept; the review left open; the dismissal removed; the log removed), all restored
SHA-identical. **Not covered by this fix:** `sendCrypto`'s same shape (`CryptoSendScreen`, G76's neighbour) still throws
uncaught on a refusal; no baseline moves (the notice renders on no walk state).

**Phase B's M13 note.** M13 (the review's balance row removed and re-inserted where it already sat) survived because it is an
**identity mutation by design** — the file differs from the original by a blank line. It was never a test gap: **M13r** (the balance
row moved above the two details rows) proves the row-order assertion in B1.

### Correction to the record — the Gate 105 commit's subject and message

**The pushed commit `2dffadbd853fbd7c675289a8368668b46ccdd761` carries the wrong subject and no body.** Its subject is
the clipboard command line, `cat /d/Claude/_handoffs/gate105/commit-message.txt > /dev/clipboard; echo COPIED` — a
Sourcetree clipboard slip. An amend, `0b0ed5e3ad1af5ffc1be71cec93ca6bf41a7a723`, was made and **never pushed**, and was
discarded by a soft reset. **The pushed commit is never rewritten.** Its tree is correct (`CLAUDE.md`, the register and
`FLOW-6-COMPLETION.md` at blobs `752256f3…`, `b796c9fe…`, `2b07b5d4…`), and the tag `mvp-gate105` and its one-line
message ("MVP Gate 105: Flow 6 completion record (documents only).") are correct. The intended message
(`D:\Claude\_handoffs\gate105\commit-message.txt`), reproduced here:

```
MVP Gate 105: Flow 6 completion record

Documents only. No file under src/, e2e/ or public/ changed; 560 baselines
byte-identical (digest 63fe1401c567...); 1746 tests in 52 files; DS v2.15.0.

- FLOW-6-COMPLETION.md (new): the Flow 6 record - the new-recipient flow and
  the high-risk transfer alert, the history shapes, the rule and its copy,
  schema v5, the test-accounts table (the (c) figure is RM 2,647.67 on fresh
  demo data), Decisions 35-40, the R100, R101, R102, R103 and R104 rulings,
  the deviations from Figma, the open items and the gate list 100-105.
- CLAUDE.md: a Flow 6 completion section; names Gate 100.
- Register 2ax: G75 opened (the "Demo data restored." notice over
  "+ New recipient"); G71 investigated, still open until Gate 106; the silent
  close-check explained (a 51-80 s digest loop with no output, not a crash);
  corrections to the record (R100-5, R100-10 and R103-11 wording carried
  from the review thread; Gate 101 built 9 Nov, committed and tagged 11 Nov).
- Decision 40 = B recorded; built at Gate 106.

Next free: section 2ay, gap G76, Teku decision 41.
```

### Nothing was removed from this register at this gate. `FLOW-6-COMPLETION.md` is a closed record and is not edited; this section carries the update.

## 2az. Status at MVP Gate 109 (2026-11-20) — Flow 2 (Monarch Academy); DS v2.17.0; G77–G87 opened; Decisions 41–59 recorded

**The tally moves by eleven: G77–G87 are opened, none closed.** Chained from §2ay's 75 / 41 / 34: **86 entries, 41
closed, 45 open; the highest number is G87.** The open count is chained, not re-derived (the §2av caveat still applies).
**Next free: section `2ba`, gap `G88`, Teku decision 60.**

### Opened

- **G77 — OPEN, retrofit session.** A refused crypto send is uncaught. `CryptoSendScreen.tsx:162` calls `sendCrypto`
  with no `try` / `catch`, so a refusal from `cryptoSendProblem` throws inside the click handler: no message, the
  summary stays open, one uncaught page error — the shape `SendScreen` had before R106-10. **Decision: solution
  concluded, fix put off** — the retrofit session applies R106-10's pattern (log, the `'send-refused'` notice, clear the
  draft, go back one step). Gate 109 does not touch `CryptoSendScreen.tsx`.
- **G78 — OPEN, DS round (contrast).** `ProgressIcon`'s arc (`green-400`) is 2.12:1 on white and 1.90:1 on its track;
  the track is `#262626` on the dark card (1.00:1): invisible. As written in the DS `CLAUDE.md` Gate 108 section. Flow 2
  uses `ProgressIcon` in the Essential Tasks row, where the caption carries the count (R108-6), so the ring is
  decorative.
- **G79 — OPEN, DS round (contrast).** The white focus ring on a `green-500` surface is 2.56:1 (WCAG 1.4.11 needs
  3:1), as Figma's Inverse Focus draws it. Reached in Flow 2 by "See budgets" inside the Spotlight card.
- **G80 — OPEN, DS round.** Text-only `Button size="s"` pads 4 all round; Figma pads 4 / 12. A default-render fix that
  moves 5 MVP buttons. "See budgets" measures 26 tall at 375 (the DS's responsive line height).
- **G81 — OPEN, DS round (contrast).** The kicker colours (cyan-600 3.70, orange-500 2.34, red-500 3.64) and the −400
  tile glyphs (1.99–2.86) on the light page, as drawn. Reached by Wealth Wisdom's three "Start here" tiles.
- **G82 — OPEN, DS round.** Figma resolves `border/default` to `#e7eaed`; the repo's `--mapped-border-default` is
  `#e5e5e5`. The build binds the name and changes nothing.
- **G83 — OPEN, DS round.** DS `CardSmartInsightsRow`: a `default` row rendered as a `<button>` (the `onClick` case with
  no `linkLabel`, R108-5) sets no `color`, so its leading slot takes the user-agent button colour (black). A bare
  `currentColor` glyph passed in would show black on the dark card. **Unused by Flow 2**: the App Guide row carries a
  link (so it is not a button) and a `ProgressIcon`; the nudge is the `green` variant, which tints its slot. DS round.
- **G84 — OPEN, DS round (asset), raised by Gate 109 Phase A2.** The DS has no artwork for the level cards' watermark,
  Figma `Group 279` (`logo_monarch_L`, 111 x 75.56, white, 20 % opacity, overlay blend). The DS `logo_monarch` icon is a
  different mark (the FAB crown) in a square 24 viewBox. The prototype ships the vector exactly as the Figma remote
  connector serves it, as an illustration (`public/media/illustrations/academy-mark.svg`, sha256 `327ca0ff…a8a9`, the
  Decision 37 shield precedent). **Teku's fork (Phase A2 report F1):** keep that asset, add the mark to the DS, or drop
  the watermark. **Decision 56 = A (delegated, 21 Nov): keep the asset.** The MVP is not blocked; the gap stays open
  only as a DS-round question (add the mark to the DS if it is reused).
- **G85 — OPEN, DS round (`shape-mismatch`, the G18 / G28 question), raised by Gate 109 Phase A2.**
  `CardFeaturesAndEducation` hugs its content; Figma's App Guide fixes every tile at **108.33 x 108** (`1266:14274`,
  `card/features and education`, read 20 Nov 2026). Built, the tiles render **92** tall at 375 (two-line labels) and, at
  430, **76** for a row whose labels fit one line beside 92-tall rows — so rows of one grid differ in height. The DS has
  no height or `sizing` option for the block axis. Not composed around (rule 3, §8 of the Gate 109 prompt). **Decision:
  none yet** — the DS round decides whether the tile fixes its height, and at what.
- **G86 — OPEN, DS round, raised by Gate 109 Phase A2.** `CardSmartInsightsRow` always draws the `chevron_right` after
  its caption (its type says so: "Rendered with a trailing `chevron_right`"). With neither a link nor `onClick` the row is
  not interactive, so Flow 2's all-done row ("Essentials complete / 6 of 6 completed ›", Decision 46) shows a chevron
  that leads nowhere. Figma draws no all-done state. **Decision: none yet** — a DS prop to omit the chevron, or the MVP
  accepts it.
- **G87 — OPEN, DS round (the Gate 26 shape), raised by Gate 109 Phase A2.** `ProgressBar`'s track is
  `--mapped-surface-subtle-default`, which flips `#f2f2f2` -> `#262626` in dark. On Flow 2's level cards — theme-invariant
  brand gradients (Decision 53) — the dark track reads as a near-black slot on blue / violet. Figma draws no dark frame.
  The green fill keeps its contrast; this is appearance, not a contrast failure. **Decision: none yet.**

### Decisions 41–59 (Flow 2)

Teku delegated Flow 2's calls to the review thread (19–20 Nov 2026); each delegated decision is overturnable by Teku.
Bases are the Gate 107 investigation's forks (`D:\Claude\_handoffs\gate107-phaseA\REPORT.md` §6) and the DS Gate 108
record.

| | decision | basis |
|---|---|---|
| 41 = A | The two hubs as drawn. No lesson, quiz or video screen; every drawn control with no destination raises "Coming soon." | Gate 107 F1 |
| 42 = B | App Guide tiles with an existing screen open it; the rest say "Coming soon." (the table below) | Gate 107 F12: the tab is called App Guide; a real screen is the most honest guide |
| 43 = B | Home's three Academy tiles do what the same App Guide tile does (Track Spending -> Transactions; Buy and Sell Stocks and Smart Insights -> "Coming soon.") | Gate 107 F2 |
| 44 = B | The green nudge: "You have RM {N}K in Main" / "Learn how savings interest works (4 min)", N = `Math.floor(balance / 1000)`; tap -> "Coming soon." | Gate 107 F3 (an education line, not a nudge to move money) |
| 45 = B | Levels from the Essential Tasks checklist: 0–1 Lv1 "Getting Started", 2–3 Lv2 "Explorer", 4–5 Lv3 "Pro User", 6 Lv4 "Monarch Master". Wealth Wisdom: "Your learning", "Lessons are coming soon.", bar 0, no badge | Gate 107 F4 |
| 46 = B | The six Essential Tasks (Make a transfer, Add a recipient, Set a budget, Turn on auto-save for a goal, Capture a receipt, Recategorise a transaction), each derived from stored data; title = first undone; caption "{done} of 6 completed"; all done: "Essentials complete", no link | Gate 107 F5 |
| 47 = A | No "+100XP" anywhere | Gate 107 F8 (the incentive caution in its §5.2) |
| 48 = B | Spotlight "Introducing budgets", Inverse "See budgets" -> Budget tab; no device frame; a screenshot of Monarch's own Budget screen | Gate 107 F13 (drop "smart", Decision 36) |
| 49 = A | "Start here, {first name}"; "Budgets" for "Smart budgets"; "Safety & Support" for "Safety & Smart Support"; "Smart Insights" unchanged | Gate 107 §2.5 (AI / smart labels) and Decision 36 |
| 50 = A | "Short courses" for "Quick Wins (2 min reads)"; course lines without the leading bullet | Gate 107 §2.4 (copy slips) |
| 51 = B | The green row's leading slot takes the bare 32 px `insights` glyph; no `IconObject` success colour | DS Gate 108 (F6 = B) |
| 52 = B | `.mn-card-features--outline` top-aligns its content | DS Gate 108 (F10 = B), shipped in v2.16.0 |
| 53 | App Guide's level-card gradient ends on `--brand-blue-400`; Wealth Wisdom's runs violet-700 -> violet-400; composed in MVP CSS | DS Gate 108 (F15), the Gate 73 composed-from-brand precedent |
| 54 = B | The level-card bar is `ProgressBar variant="green"` (green-600 light, green-400 dark) — **Teku's own decision**, "DS fill option first" | DS Gate 110, v2.17.0 |
| 55 | Title Case for every tile label, including Home's "Buy and Sell Stocks" (delegated 20 Nov) | The app's own short labels ("This Month", "Track Spending") |
| 56 = A | Keep Figma's level-card watermark (`Group 279`, `logo_monarch_L`) as an illustration, `academy-mark.svg`; G84 stays open only as a DS-round question | Phase A2 fork F1; the Decision 37 shield precedent. Delegated 21 Nov |
| 57 = A | Essential task 5 "Capture a receipt" opens the Receipts tab (one tap from Add), not the add modal | Phase A2 fork F3; opening the modal directly needs a new location-state hook in `ReceiptsTab`. Delegated 21 Nov |
| 58 | The categories and the empty line as Phase A2 proposed them (R107-2): Inflation? and Diversification -> Investing; "3 ways to save" and the nudge -> All only; the courses -> Investing / Retirement / Crypto; an empty chip reads "Nothing on {topic} yet." | Phase A2 fork F6. Delegated 21 Nov |
| 59 = A | The promo band is a pointer target; the Explore link inside it is the announced, keyboard control | Phase A2 fork F8 (R107-5); a `<button>` around the band would nest the link. Delegated 21 Nov |

**Decision 42's destination table, as built** (`src/data/academy.ts`, `src/flows/academy/academyTabs.ts`):

| tile | opens | how the tab is selected |
|---|---|---|
| Instant Transfers | `/transfer`, Bank | `transferTab: 'bank'` in location state (Gate 92 `requestedTransferTab`) |
| Crypto Transfers | `/transfer`, Crypto | `transferTab: 'crypto'` |
| Monitor Asset Performance | `/finance`, Overview | `financeTab: 'overview'` (Gate 69 `requestedFinanceTab`) |
| Track Spending | `/finance`, Transactions | `financeTab: 'transactions'` |
| Budgets | `/finance`, Budget | `financeTab: 'budget'` |
| Savings Goals, Automated Savings | `/finance`, Plans | `financeTab: 'plans'` |
| Account Controls | `/settings` | — |
| Add Money, Scheduled Payments, Managing Accounts, Buy and Sell Crypto, Buy and Sell Stocks, Fraud Protection, Smart Insights, Spending Alerts | "Coming soon." | — |

Home replaces its own history entry with `homeTab` before it navigates (the Gate 87 mechanism), so Back lands on Home's
tab. **The Academy does not hand its tab over (R109-7):** only App Guide has destinations, so Back from one always lands
on the default tab. Task 5 (Capture a receipt) opens `/finance` on the Receipts tab (`financeTab: 'receipts'`, Decision 57).

### Rulings

- **R107-1** `/academy` chrome `{ nav: 'suppressed', fab: true, statusBar: 'page' }` — the first route with a
  suppressed nav and a FAB. Measured: the FAB at `[303, 660, 56, 56]` (375) and `[358, 660, 56, 56]` (430); the last
  content ends at y 652 when scrolled to the bottom (the 160 px reserve), 8 px clear. `AppShell`'s notice lift now keys
  on `nav !== 'suppressed' || fab`, so a "Coming soon." sits above the FAB on this route.
- **R107-2** The chips scroll sideways (`.mvp-column--bleed`) and filter Wealth Wisdom by category. Categories
  (Claude's): Inflation? and Diversification -> Investing; "3 ways to save" -> none (All only); Investing 101 ->
  Investing; Retirement planning -> Retirement; Crypto: Risks & Opportunities -> Crypto; the nudge -> All only. Taxes has
  no item; its empty line reads "Nothing on Taxes yet."
- **R107-3** The search matches tile labels and group names, case-insensitive; a group-name match keeps every tile in
  the group. No match: `NoResults`, glyph `search`, "No features match" / "Try a feature name, like Budgets or
  Transfers." / "Clear search".
- **R107-4** Nothing stored. Schema stays 6; no migration; no tester reset.
- **R107-5** Home's "Explore" link and the promo band open `/academy`. The band is a pointer target; the Explore link
  inside it is the keyboard and screen-reader route, so the band is not a second control.
- **R107-6** (the review thread's 19 Nov 2026 brief; recorded here at Gate 109 Phase A3 — Phase A2 had it as missing,
  and this line is edited in place) **One DS gate first carries every gap:** the parts and gaps Flow 2 needed from the
  DS were gathered into a single DS gate that ships before the MVP build, applied as **DS Gate 108** (v2.16.0; DS Gate
  110, v2.17.0, followed with `ProgressBar variant="green"`, Decision 54). Only that phrase and its application are on
  disk; the brief's fuller wording was not available to Phase A3.
- **R107-7** Content in `src/data/academy.ts`, data only, outside `seedFingerprint`; colours as DS names.
- **R107-8** The stale "Gate 78" comments in `src/data/types.ts` and `src/data/goals.ts` now name Gate 109.
- **R109-1** Task 1 is done when any row carries a `recipientId`, or any row is an outgoing `kind: 'transfer'` with no
  `goalId`. Seeded sends count.
- **R109-2** Task 6 is done when there is a `categoryRules` entry, or any seeded row's live category differs from its
  `TRANSACTIONS` category.
- **R109-3** "Start here, {first name}" is one colour (`SectionHeader` takes one string); Figma's second colour on the
  name is a recorded divergence.
- **R109-4** The first name ("Margaret") is a literal in three files — Home, Finance and the Academy — and no profile
  record exists. One `PROFILE` constant in `src/data/`, read by all three (0 baselines move), is built in the retrofit
  session, not here. (Phase A2 fork F2.)
- **R109-5** The Spotlight picture is **384 x 832**, resampled from the 1125 x 2436 capture (Lanczos, no sharpening, no
  crop, same aspect within 1 px): exactly 3x the 128 px slot at DPR 3, 179,194 bytes where the capture was 678,643.
  (Phase A2 fork F4; Gate 25 records the same concern for oversupplied assets.)
- **R109-6** The Spotlight card keeps Figma's 343 / 210 proportion (`aspect-ratio`): 210 tall at 375 and 243.67 at 430,
  where a fixed 210 would need a `token-exempt` literal (no ramp step is 210). (Phase A2 fork F5.)
- **R109-7** The Academy has no tab handover of its own: the replace-with-`{ academyTab }` before navigating,
  `requestedAcademyTab` and `ACADEMY_TAB_STATE_KEY` are removed. Nothing on Wealth Wisdom navigates, so the entry always
  recorded the default tab and the code was inert (Phase A2 fork F7, mutation candidate A23). Back from a destination
  lands on the Academy's default tab, the only tab with destinations; the first Wealth Wisdom control that navigates
  brings the handover back in the Gate 87 shape. Home's `homeTab` and the Finance and Transfer tab requests are
  unchanged.

**On the seed:** tasks 1 (the seeded crypto transfers), 3, 4 (Bali Trip's auto-save) and 5 are done; 2 and 6 are not.
4 of 6 -> **Lv3 "Pro User"**, card title **"Add a recipient"**. Main is RM 27,978.59 -> **"You have RM 27K in Main"**.

### Nothing was removed from this register at this gate.

### Gate 109 Phase B record (21 Nov 2026) — two test gaps found by mutation, fixed test-only

- **A19 — a real test gap.** With `e.stopPropagation()` removed from Home's Explore handler the whole spec still passed: the
  mutation leaves `history.state.idx 2` (a second Home entry; Back is needed twice). Fixed by `B16` (one history entry for
  the Explore tap, Enter on the link and the band tap; Back returns to the starting index), which reads `history.state.idx`.
- **E1 — a real test gap.** Only the first undone task's link was ever opened; the `destination` of the other five Essential
  Tasks was asserted by nothing. Fixed by `B17` (six tests, one per task, a hard-coded landing table, not the data).
- **X2 — equivalent, not a finding.** The Explore link's own handler is redundant with the band's.
- **Totals after the fix:** `e2e/academy.spec.ts` **49 tests** (42 + B16 + six B17); suite **1873 in 54 files** (the Phase A3
  figures of 42 and 1866 stand as that phase's record); baselines 592, digest
  `abb23d6b27f27f41966982deb10cddb84e3de103eca96863aeba21a226bd7869`, unchanged. The spec change is append-only.
- **Mutation proofs:** a refused negative control and 38 mutations proved, each running one test, failing on an assertion,
  restoring byte-identical and re-passing. No gap number is opened or closed; the tally does not move.

## 2ba. Status at MVP Gate 111 (2026-11-23) — Flow 2 completion record; no gap opened or closed

**The tally does not move.** Chained from §2az: **86 entries, 41 closed, 45 open; the highest number is G87.** Gate 111
wrote documents only (`FLOW-2-COMPLETION.md`, this section and a `CLAUDE.md` section); no gap was opened or closed, because
the reading found none that was not already registered. **Next free: section `2bb`, gap `G88`, Teku decision 60.**

- **The record.** `FLOW-2-COMPLETION.md` is the flow's summary: scope, how it works, the seed's figures, Decisions 41–59
  and R107-1 to R110-4 with whose and when, the standards, the Figma lineage, the deviations, the open items (G77–G87 are
  reproduced there with their owners) and the gate list (107, DS 108, 109's first start, DS 110, 109, 111).
- **R108-1 to R108-10 and R110-1 to R110-4 are in the DS repo's `CLAUDE.md`, not in §2az.** `FLOW-2-COMPLETION.md` §5.2 is
  their MVP home; the MVP register does not repeat them.
- **Correction (insert-only).** The Gate 109 Phase B record in `CLAUDE.md` says `e2e/academy.spec.ts` "is LF, not CRLF as Phase
  A2's report says". Re-checked at Gate 111: the committed blob is LF (0 CR, 502 LF; `136c78403e4751d27e0ae4f6cd779e9f1841a843`)
  and the working-tree file is CRLF (502 CR, 502 LF). Phase A2 is right about the working tree. The earlier line is left as
  written.
- **Phone walks.** Flow 2's walk passed on Teku's phone on 23 Nov 2026 [verified]. Flows 4, 5 and 6 record a real-phone walk
  as unconfirmed in their own completion records, and Flow 11's record is silent (`FLOW-2-COMPLETION.md` §9.6). Whether any of
  the four has been walked since is on no file.

### Nothing was removed from this register at this gate.

## 2bb. Status at MVP Gate 112 (2026-11-25) — the send guards; G77 and G76 closed; G88 opened; Decisions 60–63

**The tally moves: G88 is opened, G76 and G77 are closed.** Chained from §2ba's 86 / 41 / 45: **87 entries, 43 closed, 44 open;
the highest number is G88.** (The open count is chained, not re-derived — the §2av caveat still applies.)
**Next free: section `2bc`, gap `G89`, Teku decision 64.**

Gate 112 is the first gate of the retrofit series (Phase A: `D:\Claude\_handoffs\gate112-phaseA\REPORT.md`). It changes one
source file, `src/flows/transfer/CryptoSendScreen.tsx`, and adds one spec, `e2e/send-guards.spec.ts`. No baseline, schema, seed,
DS or token change; no walk state added.

### Decisions and rulings

- **Decision 60 = A (Teku, 25 Nov 2026, Phase A's F1).** Each writer check gets a real test. The spec serves the dev server's
  `/src/data/derive.ts` to ONE tab with the UI-side amount check neutralised (`transferAmountError` for the bank,
  `cryptoAmountError` for crypto) through `page.route`; a real two-tab drain then reaches the writer's own check. The rewrite
  must match the served module exactly once per fetch, and every test asserts it did, so a renamed function fails loudly
  instead of testing nothing. Dev-server-only, like `ocr.spec.ts`; under `vite preview` no fetch of the module happens and the
  first assertion fails with a message that says why.
- **Decision 61 = A (delegated to the review thread, F5).** Drop "Smart" wherever a rule or seed is behind it. Recorded here;
  built in Gate 114, not this gate.
- **Decision 62 = B (delegated, F7).** The UI integration round runs as Gate 116, after this series.
- **Decision 63 = A (delegated, F8).** Route-change focus is Gate 115, in this series.
- **R112-1 (F2).** On a refused crypto send, keep the contact, token and tier; clear the amount; go back one step.
  `draft.clear()` is NOT used: the crypto screen's contact is IN the draft, so clearing it sends the screen to `/transfer`
  while `navigate(-1)` is in flight (two navigations racing — the Gate 71 / Gate 101 M13 shape).
- **R112-2 (F3).** In Gate 113, the Budget picker's "Add N Categories" sits where "Save Budget" was.
- **R112-3 (F4).** In Gate 113, the Merchant view takes the filters view's height and scrolls.
- **R112-4 (F6).** No shared picker component until a fifth site exists.
- **R112-5.** R10 (the goal form and the Gate 89 standard) is closed as not owed while the form fits (Phase A measured 572 / 572).
- **R112-6.** R11 (the full-page capture height) goes to the hygiene round.
- **The series:** 112 send guards; 113 the older pickers + G32; 114 honest labels (Decision 61) + `PROFILE` (R109-4);
  115 route-change focus; 116 the UI integration round.

### G77 — CLOSED (Gate 112)

A refused crypto send was uncaught. `CryptoSendScreen.confirm` now wraps `sendCrypto(row)` in a `try`; on a refusal it logs
`console.warn('Transfer refused:', …)`, raises the existing `'send-refused'` notice, clears only the amount
(`draft.setCryptoAmount('')`) and goes back one step (`navigate(-1)`, the summary entry — Decision 28A). Closed by the fix and by
`send-guards.spec.ts` "G77 crypto…", whose six checks are: **C5** nothing is written (stored row count and the ETH quantity
unchanged), **C1** the notice with its exact title and body, **C2** no uncaught page error and exactly one `Transfer refused:`
warning, **C3** `history.state.idx` back at the amount entry (R103-17 — reads `idx`, not the screen), **C4** the amount field
empty, To still naming the contact, the header still "Send Ethereum", **C6** leaving the route dismisses the notice (the
`AppShell` route-change effect already covers the kind). C5 is checked first so a skip of the guard fails on the write itself.

### G76 — CLOSED (Gate 112)

`sendMoney`'s `sendRowProblem` call and `sendCrypto`'s `cryptoSendProblem` call had never had a skip-mutation proof, and no UI
path reaches either (Phase A, measured). They now do: the real two-tab drain through the neutralised screen check reaches the
writer, the refusal fires, and a skip of either call site makes the test fail (proofs P6 and P7). The "accepted equivalent
survivor" option was not needed. Bank test: "G76 bank…"; the crypto guard is proved by the same test as G77.

### G88 — OPEN, a feature gate after Gate 114

Home's "Smart Insights" carousel cards are fixed seed copy the ledger does not support (`src/data/insights.ts:22-47`:
"Healthcare spending up 12% vs last month", "RM 140.82 left to pay by 31 July", "Save 30% … nearby" — none derived from the
transactions). Renaming the heading (Decision 61, Gate 114) does not fix that; real insights derived from the ledger are a feature.
*(CLOSED at Gate 128, `2bl`.)*

### Notes (not entries)

- **A stale bank review history entry — UNCONFIRMED.** After another tab drains the account, tab A's review sheet closes itself
  but `history.state` stays `{ review: true }` (Phase A, first observation only; Back was not pressed). Gate 116 measures it; if
  it is real it becomes G89.
- **Phase A's corrections to the record:** the retrofit picker list's "no footer" is stale since Gate 74-B (the Budget picker has
  its own "Add N Categories" footer); line drift — G62's `SendScreen.tsx:204` is now `:287`, Flow 11's `e2e/harness.ts:1164` is
  now `:1852`; and **both send guards are unreachable from the UI today** (the amount screens refuse first), which is why a
  skip of either call site survived and why the technique above exists.
- **Found while building:** the bank refusal fires on **"Transfer now"** in the review sheet, not on "Transfer money" as this
  gate's prompt said — with the screen check neutralised the review stays open after the other tab drains the account, and the
  review's button is what calls `sendMoney`.

### Nothing was removed from this register at this gate.

## 2bc. Status at MVP Gate 113 (2026-11-25) — the older pickers hold still, focus returns, G32 closed; G89 and G90 opened

**The tally moves: G32 is closed; G89 and G90 are opened.** Chained from §2bb's 87 / 43 / 44: **89 entries, 44 closed, 45 open;
the highest number is G90.** (Chained, not re-derived — the §2av caveat still applies.)
**Next free: section `2bd`, gap `G91`, Teku decision 64.**

Gate 113 is the second gate of the retrofit series (Phase A: `D:\Claude\_handoffs\gate113-phaseA\REPORT.md`, built and measured
in a census). No DS re-pin (v2.17.0 throughout), no schema, seed, token or stored-shape change, no walk state added.
**Baselines 592 -> 592: 20 changed, 0 added, 0 deleted. Tests 1877 -> 1903 in 56 files** (`e2e/older-pickers.spec.ts`, 26).

### R4 — the Budget Category picker — CLOSED (R112-2)

`BudgetFormModal` now keeps the form view's box in the picker view: Create **526 -> 526** and Edit **594 -> 594** at 375 and 430
(before: both shrank to **494**, the header moving down 16 / 50px). The header, title, Back and ✕ do not move.

- **The form pane is never unmounted** (`.mvp-budget-views__pane--form`): in the picker view it is `visibility: hidden`,
  `inert`, `aria-hidden` — Gate 81-C's shape.
- **The held height is EXACT, not a floor — the difference from the goal form.** Seven categories make a 348px list against
  a 322 (Create) / 324 (Edit) form content box, so a shared grid cell would GROW the card. The list pane is out of flow
  (`.mvp-budget-views__pane--list`, `position: absolute; inset: 0; overflow-y: auto`) and scrolls inside the held box; the last row
  is sliced at the edge (26px of scroll in Create, 24 in Edit).
- **The footer is held as one grid cell** (`.mvp-budget-footer`): the form's buttons ghosted (`__actions[data-held]`, inert) and
  "Add N Categories" (`__commit`) at the top — **exactly Save Budget's / Save Changes' rect** (measured: x, y, width, height equal).
  The space where Cancel (and Delete) sat stays empty.
- `contentPadding="none"` in both views; the form pane carries the 16px sides (the Gate 89 correction).
- **`useTouchedValidation` ignores a blur from inside an `[inert]` subtree.** Keeping the form mounted exposed it: the browser blurs
  the trigger when its pane becomes inert, which marked an empty Create form's Category touched, turned the held `Select` invalid
  (2px border, the card +2px) and left it red after Back. Opening a field's own picker is not leaving the field. Shared hook — the
  goal form, top-up and receipt editor are unaffected in behaviour (their held fields are always valid or not held).

### R5 — the Merchant picker — CLOSED (R112-3)

The filter sheet's merchant view now takes the filters view's height: **695 at top 117** at 375 and 430 (before: **764 at top 48**,
`sizing="fill"`, the header jumping 69px). `sizing="hug"` in both views; the filters pane stays in flow, held and inert; the
merchant pane is out of flow and scrolls (23 rows, scrollHeight 1148 in 512). The Apply button is held in the actions region
(`.mvp-txn-filter__actions[data-held]`) so that region keeps its height. Below the list sits the empty band where Apply is.

### R6 — focus return — CLOSED

`src/flows/finance/usePickerFocus.ts`, used by the Budget (Create and Edit), Merchant and Goal Funding Source pickers.

- **On open**, focus moves to the selected option (or the first) with `preventScroll`, revealed only inside the picker's own scroll
  box. (Not in the prompt; without it a keyboard user is left on `body`, from which Tab leaves the modal.)
- **On Back and on a commit** ("Add N Categories"; the goal pick; the merchant view's commit is Back), focus returns to the trigger
  (the `Select`'s input).
- **Pointer-aware, as Gate 89-B.** A document capture-phase `click` listener records whether the activation was a pointer
  (`detail > 0`); the flag is read for the open focus and cleared, so only a click made inside the picker sets it. After a pointer,
  focus moves with `focusVisible: false`. **Measured load-bearing:** without it, a pointer Back leaves the readonly input matching
  `:focus-visible` (Chromium's text-input heuristic).
- **Holds 400 ms** (R92-24's window, asserted with a `focusout` counter).
- **0 baselines** — proven: the 8 R4/R5 captures byte-identical with and without R6, and `add-goal-source` passes with it.
- **The `goal-form-views.spec.ts` pin is rewritten, deliberately.** Test (e) pinned `document.activeElement === document.body` after
  Back and after a pick (Gate 81-C: "the retrofit session's call"). It now asserts the trigger is focused with `:focus-visible`
  false after a pointer round trip. Title changed from "…focus is left on the document exactly as it was before this gate" to
  "…focus returns to the Funding Source trigger".

### G32 — CLOSED

`ReceiptViewer`'s two sub-views pass `onBack` and `backLabel="Back to receipt"` to `Modal`, replacing the `IconButton` in
`headerIconLeft` (which rendered inside the centred title group, in primary blue, and made the header 74 tall). The control is now
`OverlayHeader`'s own: flush left at card + 16, 32 x 32, `rgb(54, 60, 67)` (the close control's colour), header **64**. Moved exactly
the 12 `finance-receipts-view-{picker,editor,replace}-*` baselines; the viewer's four states cannot shift. Two `link-editor.spec.ts`
locators that named `.mn-overlay-header__title-group .mn-btn` now name the role or the leading track. `IconButton` is no longer
imported by `ReceiptViewer.tsx`.

### G89 — OPEN, DS round: `Select` has no keyboard open path

`Select.tsx` opens only from the control's `onClick` (`:270-274`) and the chevron (`tabIndex={-1}`); there is no `onKeyDown`. So a
keyboard user who Tabs to any `Select` — the three pickers' triggers included — cannot open it with Enter, Space, ArrowDown or
Alt+ArrowDown. A combobox must open from the keyboard (WAI-ARIA combobox pattern). Not patched in the MVP (rule 3). R6's keyboard
tests therefore open the picker by pointer and then use the keyboard inside it.

### G90 — OPEN, DS round: `Select`'s 2px states grow the control by 2px

`.mn-select__control` is `border: 1px` at rest and `border-width: 2px` when focused (`:focus-within`), selected or invalid
(`Select.css:120-125`, `:139-142`), with no padding compensation, so the control's box grows 2px and everything after it moves. R6
makes it visible: after a round trip the returned focus grows an unselected trigger (Budget Create, Merchant at rest), so the card
ends 2px taller than it opened (Modal top -1, Sheet top -2). Clicking the field had the same effect before this gate. The spec compares
after-Back to the form measured with the trigger focused, so the delta is attributed, not hidden.

### Notes (not entries)

- **`Select` paints focus with `:focus-within`, not `:focus-visible`.** So `focusVisible: false` withholds the `:focus-visible` match,
  but a trigger focused after a pointer return still draws the field's focused border — the same state as just after clicking it.
  Normal for a text-entry control; recorded so "no ring after pointer" is read at the `:focus-visible` level.
- **Phase A of 112's correction carried:** the Budget picker HAS a footer since Gate 74-B ("Add N Categories"); the retrofit list's
  "no footer" was stale. This gate holds it.
- **`ReceiptViewer` has two sub-views (`picker`, `editor`), not three.** `view-replace` is the Replace confirmation stacked over the picker.
- **The Gate 81-C goal form is unchanged** except for R6 (R112-5: R10 closed as not owed).
- **The `merchant` baseline now shows the list scrolled.** Its prepare steps tick Aeon Big then IKEA; in the shorter held box
  IKEA is below the fold, so Playwright scrolls it into view before clicking, and the capture shows Celcom … Netflix with IKEA
  selected and Aeon Big (also selected) out of view above. Deterministic (the same scroll every run); the capture no longer shows
  both ticks at once. Changing the prepare steps was not in this gate's scope (fork F2 in the Phase A report).
- **Minted:** 592 -> 592, 20 changed (exactly the predicted set), 0 added, 0 deleted; digest after the mint
  `c86ebe63dba48063334d44137e19a2370f22b317a42c58b133aaf0a7d7932ef6` (standing command). All 20 opened.
- **Post-mint full run (census):** 1903 passed / 0 failed, 1.2 h, 0 `writing actual`, digest unchanged.

### Nothing was removed from this register at this gate.

---

## 2bd. Status at MVP Gate 116 (2026-11-27) — Flow 3 (Monarch Steward); DS v2.18.0; G91–G93 opened and closed; G95 and G96 opened; Decisions 64–75 recorded

The pin moved `v2.17.0` (`17972f28…`) -> **`v2.18.0`** (`21d60136e2f0c75bb7c2567bbce696ac02bf0321`). There are no MVP
Gates 114 or 115: Gate 114 was the Flow 3 investigation (Phase A only, no commit; `D:\Claude\_handoffs\gate114-phaseA\`)
and DS Gate 115 shipped v2.18.0 (Flow 3's parts). **The re-pin alone moved 0 baselines.** The Steward is a bottom sheet
opened by the FAB; `/steward` is gone. See `CLAUDE.md` "Flow 3 — the Monarch Steward (Gate 116)" for the build.

### Decisions 64–75 (Teku, 26 Nov 2026; numbers final)

| # | ruling |
|---|---|
| **64 = B** | Question chips, plus typed text matched to the same questions by keywords. No match: search the user's own records (as drawn on `1266:14411`). Nothing found: an honest fallback listing the questions it can answer. |
| **65 = E** | "Last month" and "this week" anchor on the newest ledger row (`ledgerNow`), compare equal day counts, and name the ranges. "This week" = the 7 days ending on the newest ledger day. Dates through `format.ts` only. |
| **66 = H** | The thread lives for the app session in one app-level in-memory holder. It survives navigation and closing the sheet; a reload clears it. No schema change (stays v6), no tester reset, nothing typed is stored. |
| **67 = J** | The Steward is a bottom sheet over the current screen. The FAB is an action that opens it. ✕, the scrim and device Back close it. `/steward` is removed (its 4 baselines deleted; `ROUTES` 38 -> 37). |
| **68 = L** | The name is "Monarch Steward". The FAB's `aria-label` is "Open Monarch Steward". No "AI" in any label. The gradient stays (DS `tone="ai"`). |
| **69 = N** | One undrawn line under the welcome subtitle: "Steward answers from your Monarch data using fixed rules. It isn’t a person or an AI, and it doesn’t give financial advice." Small, subtle text. |
| **70 = P** | All seven questions answered from data, plus the investment refusal with the real allocation, plus real search. Undrawn answers reuse the drawn parts. "View my transactions" opens the Transactions tab. "How do I reduce this?" gives facts only, with a link to Budgets, and never tells the user what to do — its own test over the rendered copy and the data module. |
| **71 = S** | Placeholder "Ask about your spending, or search". No mic; a text field and a send button. |
| **72 = U** | Under the refusal only two rows: "Increase emergency savings" (the Emergency Funds goal) and "Learn more in Monarch Academy" (Academy's Wealth Wisdom tab). No ETF or dollar-cost-averaging rows. |
| **73 = X** | The adviser row is a plain sentence, not a control: "For personal investment advice, speak to a licensed adviser." |
| **74 = AB** | The header is the DS `Sheet` with `headerTone="ai"`, the Monarch mark in `headerTitleLeading`, the title centred (Figma draws it left; overridden). |
| **75 = AC** | The drawn typos are fixed and each is a recorded deviation: "Am I spending more than last month?" (no space before "?"), "Where should I invest it?", "but I can help", "Monarch Academy", "How do I reduce this?", "View my transactions" (no full stop). |

### R113-1 … R113-4 (Gate 113's commit message; entered here, they were not in this register)

- **R113-1** G90's 2 px on return is accepted at Gate 113 and fixed in the DS round.
- **R113-2** F2 = A: the `merchant` baselines as minted (the list shown scrolled).
- **R113-3** focus on open is accepted.
- **R113-4** the empty bands are accepted.

### R116 rulings (review thread, overturnable)

From the Gate 116 prompt:

- **R116-1** Gate numbers (R115-T3): 114 = the Flow 3 investigation (no commit), DS 115 = the Flow 3 parts, 116 = this
  gate. Register `2bb`'s provisional 114–116 for the retrofit series are superseded; the retrofit gates (labels +
  `PROFILE`, route-change focus, the UI integration round) take numbers when they open. Decisions 62 and 63 keep their
  meaning; their gate numbers are void.
- **R116-2** Accessibility: the thread is `role="log"` (polite); focus stays in the composer after sending; chips are
  buttons; a chip's text becomes the sent bubble.
  - **Superseded in part at Gate 117 (R117-1, §2be):** focus stays in the composer only after a typed send or a chip
    activated by keyboard; a clicked or tapped chip moves it to the thread.
- **R116-3** "Decision 4A" verified on disk: it is Gate 85's Decision 4 (the date chips stay anchored on the newest
  ledger row after persisted writes); the anchor itself is Gate 41's `ledgerNow`. Decision 65 stands either way.
- **R116-4** The FAB stays on `/`, `/finance`, `/more` and `/academy` and opens the sheet. The sheet is a history entry
  (the Gate 93 review-entry shape), so device Back closes it. While open the FAB sits behind the scrim. On close, focus
  returns to the FAB, held over a 400 ms window (R92-24).
- **R116-5** "At this rate" (Gate 114 F5b): the stored auto-save amount when auto-save is on; otherwise the average monthly
  contribution over the three whole months before the anchor month (Jun–Aug 2026 on the seed). The answer says which
  rate and over which months. No contributions in that window: it says so and makes no projection.
- **R116-6** Q5: amount chips +RM 100.00 / +RM 250.00 / +RM 500.00 (the set proposed here) re-run the same projection,
  labelled as an illustration of arithmetic, never a recommendation.
- **R116-8** Budgets: the answer names each budget's period, so a 2025 seed budget is never presented as current.

Proposed by Phase A and **accepted by the review thread on 28 Nov 2026**:

- **R116-7** An undrawn destination closes the sheet first, then raises "Coming soon." on the screen beneath.
- **R116-9** The welcome shows only while the thread is empty; follow-up chips show only on the latest turn.
- **R116-10** A destination on the route already under the sheet (`/finance`, `/academy`) carries a fresh
  `stewardVisit` number in history state and the shell keys its outlet on it, so the route remounts and its tab
  initialiser reads the requested tab. It changes for nothing else.
- **R116-11** The Academy tab handover R109-7 deferred: the Wealth Wisdom row passes `{ academyTab: 'wealth-wisdom' }`
  and `AcademyScreen`'s lazy initialiser reads it (`requestedAcademyTab`, the `requestedFinanceTab` shape).
- **R116-12** 32 px between turns (undrawn; `--brand-scale-800`).
- **R116-13** The refusal's donut box is 96 (`--brand-scale-1500`), 4 px under Figma's 100, rather than a literal.

From the review thread's Phase A2 prompt (28 Nov 2026, on Phase A's forks):

- **R116-14** Percentages follow the drawing's precision: whole percent in the answers' sentences and rows ("27% less",
  "87% of the week"), one decimal in the allocation legend ("31.2%"), holding changes unchanged, half away from zero. The
  Node tests keep the unrounded figures and the printed strings are asserted.
- **R116-15** In spending answers a rise reads in the error colour and a fall in the success colour (holdings keep up =
  green), overriding Figma's green rise; if the DS cannot express it without a DS change, keep the drawn colours and record
  the gap. **It cannot, so the drawn colours ship.** Would be G97 (DS round): `TrendIndicator` has no inverted, spending
  sense. Not opened as an entry here; the tally and the next free number are unchanged.
- **R116-16** The composer placeholder must fit unclipped at 375; the first fitting wording of three ships with Decision
  71's meaning. **"Ask about spending, or search"** (241.92px against a 267px content box at 375, 322px at 430); Decision
  71's own words measured 281.66px.
- **R116-17** The refusal gets one walk state scrolled to its end, so the second idea row and the adviser line are
  photographed (`/ [overlay:steward-refusal-end]`, a new harness step `scrollToEnd`; +4 baselines, +8 tests). A send
  leaves the sheet at the turn's top, which `steward-refusal` keeps.
- **R116-18** Every Steward control that navigates and renders as a `Link` gets its route as `href`, with the click
  handled in-app, and a test that Tab reaches "Open Budgets". Only "Open Budgets" is a `Link` (the rows are buttons). The
  DS `Link` defaults `href="#"`, so it was already tabbable — Phase A's "no `href`" note was wrong. Other app
  `Link`s keep "#" (hygiene round).

Kept as Phase A built them (the review thread's rulings on its forks, 28 Nov 2026):

- Date ranges print through `format.ts` (the 14B rule): no current year.
- A reload with the sheet open reopens it empty; the welcome is the empty thread (Decision 66).
- Follow-up chips show on the latest turn only, and the welcome only on an empty thread (R116-9).
- "View my transactions" is an action chip that adds no bubble.
- The seed stays: "No category went up between those dates:" is the true reading.
- The donut 96 against 100, the legend dots 16 against 12 and the legend percentages in the text colour (series colours
  as text would fail contrast) are DS-owned renders: **findings for the DS round (R92-15), not overridden.**
- Search shows the newest row per merchant.
- 32px between turns.
- R116-7, R116-9, R116-10, R116-11, R116-12 and R116-13 are accepted as proposed.

### G91, G92, G93 — opened and CLOSED by DS v2.18.0

Numbered by the review thread at DS Gate 115 and entered here (the MVP build gate). Each shipped in v2.18.0 and is
consumed by this gate.

- **G91** `OverlayHeader` / `Sheet` had no `ai` tone. v2.18.0: `OverlayHeader tone?: 'default' | 'ai'`; `Sheet`
  `headerTone` and `headerTitleLeading`. A tone, not an alignment (Decision 74 keeps the centred header).
- **G92** No prompt chip. v2.18.0: `PromptChip` (`variant` tinted / outline, `tint` blue / green, `sizing` hug / fill).
- **G93** No chat bubble. v2.18.0: `ChatBubble` (`side` sent / received).
- Plus the three mapped tints they bind (R115-T1): `--mapped-surface-primary-tint`, `--mapped-surface-success-tint`,
  `--mapped-surface-neutral-tint`.

### G94 — never assigned

Reserved during DS Gate 115 Phase A for the mic glyph or the ETF / DCA row glyphs; Decisions 71 = S and 72 = U made it
unnecessary. It names nothing. **Do not reuse it** (the G24 precedent).

### G95 — OPEN, DS round: dark `--mapped-border-default` is invisible on dark surfaces

Dark `--mapped-border-default` equals the dark elevation surface `#262626` (1.00:1), so a `border/default` line is
invisible on dark sheets and cards. Visible here: the Steward's idea and help rows draw that border, and in dark it
cannot be seen (the rows still read as rows by their own surface). Found at DS Gate 115; not overridden in the MVP.

### G96 — OPEN, DS round: the `ai` header title is under AA

The white title on the `ai` gradient measures **4.00:1 at 375** and **4.11:1 at 430** (needs 4.5). Ships as drawn
(R115-4); owed to the DS round with Teku's Figma colours (the G78 / G79 / G81 precedent). `InlineMessage tone="ai"`
shares the stops and moves with any fix.

### The DS's contrast wording, corrected

DS `CLAUDE.md` Gate 115 R115-5 says the on-colour focus ring in the `ai` tone is "worst 3.15:1". The Phase A table it
came from (`gate115-ds-phaseA\REPORT.md:161`) reads **3.15 at 375 / 3.14 at 430**, so the worst is **3.14:1**; and the
header close glyph's worst point (`:159`) is **3.22 / 3.21**, so **3.21:1**. Both clear the 3.0 non-text bar; the
wording is corrected here, not in the DS file.

### Findings recorded here (not gaps)

- The refusal's legend dots are `IconObject xs` (16) where Figma draws 12; no smaller DS dot exists.
- The donut legend's percentages are in the text colour, not the series colour (a coloured figure on the page surface
  would fail contrast for several hues).
- G62 (mixed `Logo` / `Avatar` sizes in `TransactionMark`) recurs in the search tiles.

**Next free: section `2be`, gap `G97`, Teku decision 76.**

### Gate 116 Phase A2 forks (review thread, 28 Nov 2026; overturnable)

- R116-19 (A2 F1): the spending trend colours stay as drawn. G97 is opened: the DS TrendIndicator (and ListItem's trendDirection) has no inverted, spending sense, so more spending cannot be shown as unfavourable without a DS change. Owner: the DS round.
- R116-20 (A2 F2): a change that rounds to 0% prints "0% less" or "0% more"; it is not reachable on the seed. "less than 1%" wording is owed to the UI integration round.
- R116-21 (A2 F3): Ctrl / Cmd / middle clicks on "Open Budgets" are accepted as built (a phone app).
- Correction (review thread): R116-18's premise that the Steward's Link was not in the tab order was wrong. The DS Link defaults href="#", so it was tabbable; the real href still ships. Phase A's "every app Link lacks an href" finding is withdrawn.
- This supersedes the next-free line above: next free gap G98; next free Teku decision 76.

### Gate 116 fix before the commit (29 Nov 2026) — G67 closed

Phase B stopped on one defect and four surviving mutations; both are fixed in the working tree (`CLAUDE.md`, "Gate 116
fix before the commit"). No new number is used.

- **Fixed:** device Back after a Steward destination shows the tab that was under the sheet (Home, Finance, Academy);
  the deep-linked Academy's header Back still goes Home.
- **Fixed (same day):** a tab written into a history entry is kept in step with the tab in force, so a later Back never
  shows an older tab (Home, Finance, Academy, the recipient picker; after the Steward, Settings or a Send). An entry
  that names no tab is left alone.
- **Fixed (tests):** M2, M19, M26 and M33 are each caught. 45 tests in `e2e/steward.spec.ts`; the suite is 2031 in 57
  files; 632 baselines, unchanged. 35 mutations proved over 48 runs; two equivalent mutants recorded.
- **G67 — CLOSED** (on the instruction "Fix it here"; it had been left to the UI integration round). The recipient
  picker’s header Back reads the history index, not `location.key`, so a picker that is the app’s first entry goes Home
  however it got there, a deep-linked Select Token among them. The fix is in `TransferScreen.tsx`. Tests:
  `e2e/transfer.spec.ts` B13–B15. §2bd states no tally, so none is restated.
- **G97 is open** (R116-19). The "Would be G97 … not opened" wording above, and this section's heading naming only G95
  and G96, predate that ruling. Next free gap **G98**, next free Teku decision **76**, next free section **`2be`**.

## 2be. Status at MVP Gate 117 (2026-11-30) — Steward polish from the phone walk; Decision 76 recorded; R117-1

No DS change: v2.18.0 throughout. Two findings from Teku's phone walk of Flow 3 (Android, 30 Nov 2026). See `CLAUDE.md`
"Steward polish (Gate 117)" for the build.

### Decision 76 = B (Teku, delegated, 30 Nov 2026)

Tinted blue suggestion chips, placed under the reply, as one group labelled "Suggested questions". Every suggestion chip
that is not on the welcome uses `PromptChip variant="tinted" tint="blue"`, hug width, right-aligned, below the reply
bubble, never inside it; the fallback's six move out of the bubble and the bubble keeps its sentence. **Deviation from
Figma:** `1266:14410` draws the follow-ups outline. No DS change.

### R117-1 (review thread, overturnable) — a tapped chip opens no keyboard

A typed send keeps focus in the composer. A chip activated by pointer or touch moves focus to the thread
(`role="log"`, `tabIndex={-1}`, no visible ring), so it is not lost and no on-screen keyboard opens. A chip activated by
keyboard (the click's `detail === 0`) moves focus to the composer, because a hardware keyboard opens nothing. It covers
the welcome, follow-up, fallback and amount chips. **It supersedes R116-2's "focus stays in the composer after
sending"**; the rest of R116-2 stands.

### Contrast, rendered, at 375 and 430 (computed colours composited, confirmed on pixels)

| pair | light | dark | bar |
|---|---|---|---|
| suggestion text `#363c43` / `#cfd5dc` on fill `#e6f1ff` / `#022c66` | 9.76 | 9.14 | 4.5 passes |
| chip border `#e5e5e5` / `#262626` against the sheet | 1.26 | 1.00 | under 3.0 |
| chip fill against the sheet `#ffffff` / `#262626` | 1.14 | 1.12 | under 3.0 |
| chip border against its own fill | 1.10 | 1.12 | — |
| focus ring `#046eff` against the sheet | 4.49 | 3.37 | 3.0 passes |
| welcome, blue (unchanged): text on fill / border / fill | 9.76 / 1.26 / 1.14 | 9.14 / 1.00 / 1.12 | — |
| welcome, green (unchanged): text on fill / border / fill | 9.31 / 1.26 / 1.20 | 6.96 / 1.00 / 1.47 | — |
| Gate 116 outline on the sheet: text / border | 6.42 / 4.49 | 6.22 / 3.37 | — |
| Gate 116 outline inside the fallback's bubble: text / border | 5.87 / 4.11 | 4.58 / 2.48 | — |

**Finding (not fixed): the tinted chip's edge is under 3:1 in both themes**, and in dark its border is invisible on the
sheet (G95). The chips are identified by their text, which passes; WCAG 1.4.11 does not require a visible boundary
where the text identifies the control, so this is recorded for the DS round rather than treated as a failure. The ring
against the chip's fill reads 3.93 / 3.01; it is not adjacent to the fill (a 2px gap shows the sheet).

### Findings recorded here (not gaps)

- A script-synthesised click (`element.click()`) reads `detail 0`, like Enter and Space, so an activation synthesised
  by assistive technology would focus the composer. Not measured with a screen reader or on WebKit.
- Tapping the Send button moves focus from the composer to the button and back within the same task (measured, unchanged
  from Gate 116).
- "View my transactions" is an action, and sits in the group named "Suggested questions".
- **Found on the way (proposed as G98, not opened):** a focused DS `Field` with auto height grows 2px (the composer is
  46 at rest, 48 focused). `Field.css:116-123` widens the border from 1px to 2px with no padding compensation; its comment
  says `border-box` keeps the box stable, which holds only at a fixed height. So the Steward sheet sits 2px higher while
  the composer is focused, and after a tapped chip it now sits 2px lower than in the Gate 116 captures (below the cap;
  panel top 283 -> 285 at 375, 331 -> 333 at 430, in the goals state). Same family as G90 (`Select`).

**Next free: section `2bf`, gap `G98`, Teku decision `77`.**

### Gate 117 Phase A forks (review thread, 1 Dec 2026; overturnable)

- R117-2 (F1) A chip activated by assistive technology reads click detail 0 and focuses the composer, like a keyboard activation; accepted for screen-reader users. A TalkBack check is optional in the walk.
- R117-3 (F2, F3, F6) Older fallback turns keep their chips; a tapped chip sends focus to the thread (role="log", tabIndex -1, no ring); tapping a bubble may focus the thread. Accepted as built.
- R117-4 (F4) "View my transactions" stays inside the "Suggested questions" group as a suggested next step.
- R117-5 (F5) G99 is opened (DS round): the tinted PromptChip's edge is under 3:1 against the sheet (1.26 light; 1.00 dark, the G95 family). Its text passes at 9.76 / 9.14.
- R117-6 (F7) The pre-mint ran the visual spec only; the full run after the mint covers the rest. Accepted.
- R117-7 G98 is opened (DS round): a focused DS Field with auto height grows 2px (border 1px to 2px with no padding compensation, Field.css:116-123), so the Steward sheet moves 2px. The same family as G90.
- R117-8 This supersedes the next-free line above: next free gap G100; next free Teku decision 77.

## 2bf. Status at MVP Gate 120 (2026-12-04) — Flow 12 (the welcome); DS v2.19.0; Decisions 77–90 recorded; R120-1 … R120-14; the gap-number correction

**Gate 120 Phase A built Flow 12 in a census** (`D:\Claude\_handoffs\gate120-phaseA\`). The pin moves `v2.18.0` ->
`v2.19.0` (`dd9802aee5a607519e7ad5a5f130b00da46ef26a`); **the re-pin alone moved 0 of 632 baselines** (632 passed,
30.7 min, digest `e83a9486…b278bc` before and after). This gate closes no gap. G107–G110 (below) are recorded here;
the tally is not restated.

### Correction — the gap numbers after G100: G107 and G108 (next free G111)

R117-8 above says "next free gap G100". **DS Gate 119 then opened G100–G106** (DS `CLAUDE.md`, Gate 119 §1: "Next free
gap: G107"). **The review thread assigned G107 on 4 Dec**, and Gate 120's other `CodeInput` finding is **G108**, so
Gate 120's build left the next free number at **G109**; the 5 Dec fix opened G109 and G110 (below), so **the next free
number is G111**.

- **G107 — OPEN, DS round (comment only).** DS `CodeInput.css:33` still says the 58 px literal is "conditional on
  Decision 88"; Decision 88 = A is made.
- **G108 — OPEN, DS round.** DS `CodeInput` ignores typing over a full value (a full code, then a further digit or a
  `fill` of a new full code, leaves the old code). A user correcting a wrong code must delete first.

### Decisions 77–90 (77–88 Teku, delegated to the review thread, 2 Dec 2026; overturnable)

| | decision | built |
|---|---|---|
| 77 = B | a labelled demo sign-up; every drawn screen but the live camera and permissions; a demo line on each step; nothing typed is stored | yes |
| 78 = D | name, address, phone, email pre-filled and editable, then discarded; ID, date of birth, gender and password fixed and read-only | yes (`Field isReadOnly`) |
| 79 = G | every existing tester sees the welcome once on the first deploy | yes (nobody has the key) |
| 80 = K | first launch only, plus "Show the welcome again" in Settings | yes |
| 81 = L | "Skip" on every step after the welcome -> Home, marked done | yes (`HeaderDefault actionLabel`) |
| 82 = N | "Log In" -> Home as the demo user, marked done; a demo line under the buttons | yes |
| 83 = P | Light / Dark / System on the appearance step and in Settings; System is the default and follows the OS live | yes; **overturns Gate 87's Decision 6 = A** |
| 84 = S | no text-size or voice cards | yes |
| 85 = U | no permissions screen; "Finish Setup"; the step bar counts 6 | yes |
| 86 = W | the persona keeps "Margaret Consuella" with consistent fictional values | `src/data/profile.ts` |
| 87 = Y | the camera step is a still sample scan of a fictional card stamped SAMPLE | yes; no `getUserMedia` |
| 88 = A | DS `CodeInput`'s 58 px literal (DS G102) | as shipped |
| 89 = A (Teku, 4 Dec) | the welcome logo is Teku's re-export, mark and wordmark | `src/onboarding/logo_monarch_L.svg`, fills `currentColor`, container `--mapped-icon-primary-on-color` |
| 90 = D (delegated, 4 Dec) | the welcome gradient's stops from the ramp so the small white text passes AA | `--brand-blue-600` -> `--brand-blue-500` |

**The copy is approved** (4 Dec, the review thread, delegated by Teku) with edits: titles in title case (articles and
short prepositions lower-case; questions in sentence case); "This is a demo app. There are no real accounts."; "This
demo is available in Malaysia only."; "Sample Photo of an IC"; the password step's "This demo uses a fixed password,
so there's nothing to type. There's no account, so it isn't saved."; the revealed value `monarch-demo`.

**Divergences (recorded):** Figma draws the gradient `#0972ff` -> `#56adff`; shipped `--brand-blue-600` ->
`--brand-blue-500` (Teku updates Figma later, owed). The supplied logo export is filled `icon/primary/default`; the
welcome instance binds `icon/primary/on-color`, which is what ships (only the fill attributes changed).

**Next free Teku decision: 91.**

### Rulings R120-1 … R120-14 (review thread, 2 Dec 2026; overturnable)

See `CLAUDE.md`, Gate 120, for the table of how each was met. Two are met differently from the wording:

- **R120-9** (the flag pre-set for every existing test) is met with Playwright's `storageState` in the config, not an
  init script in `gotoRoute`: an init script runs on every navigation including a reload, so it would put the flag back
  under a test that removes it and reloads (`onboarding.spec.ts` does), and it would not reach navigations that bypass
  `gotoRoute`. (Reason corrected at Gate 121; the replay no longer clears the flag. Wording corrected at Gate 122: four of
  the six specs that navigate directly also call `gotoRoute`.)
- **R120-14** (Country): the drawn terms line is replaced by honest copy; a tap on the field opens a one-option picker
  view, the Gate 74-B standard.

### Two defects the census specs found, fixed before the pre-mint run

- **"Show the welcome again", then finishing from a later step, brought the welcome straight back.** Finishing goes
  BACK to the welcome's entry before replacing it with Home; that entry still carried the replay request, so the welcome
  cleared the flag it had just set and the guard redirected. Fixed by reading the request once and replacing the entry
  without it (the Gate 71 toast's shape). Caught by `onboarding.spec.ts` B12.
- **A device whose storage can be written but not read was sent back to the welcome after Log In.** The flag's read
  threw, so it read "not done". The read now falls back to the value this session set. Caught by `settings.spec.ts`'s
  blocked-storage test, whose expectation changed: on such a device the welcome now shows first (R120-1, once per launch).

### Findings (recorded, not fixed here)

- **The welcome's drawn gradient fails AA for its small white text** (tagline 3.30, Log In 2.57, the demo line 2.49).
  Resolved by Decision 90 = D: tagline 5.29, Log In 4.62, the demo line 4.51, headline 5.37, the Log In outline 4.57.
- **Teku's first `logo_monarch_L.svg` held the mark only.** Resolved by Decision 89 = A (his re-export).
- **At 375 the taller Settings page puts the fixed "Demo data restored." notice over the Reset card** (it floated over
  blank space before). The G75 family; recorded, not fixed.
- **React's StrictMode runs `<Navigate>`'s effect twice in development**, so the guard's redirect is two replaces
  (no extra history entry). Recorded so a later count of replaces is not read as a defect.

### Phase B's finding and the fix before the commit (5 Dec 2026)

**R120-1 amended (the review thread, 5 Dec; overturnable): the replay does not clear the flag.** As first ruled, "Show
the welcome again" cleared it, so the guard sent every route back to `/welcome`: device Back from the replayed welcome
did not return to Settings, and further Backs left the app (against Gate 116's rule, G67's family). The thread's own
ruling caused it. `clearOnboarded`, the `onboardingReplay` field and the replay effect are removed. Phase B also found
four behaviours no test pinned (a refused flag write, Next on a wrong full code, the draft after leaving without a
reload, the one `PROFILE`) and one held only by baselines (Date of Birth read-only); `onboarding.spec.ts` now pins
them (27 tests; the suite is 2173 in 58 files). See `CLAUDE.md`, Gate 120. No baseline moved.

- **G109 — OPEN, DS round.** The unselected theme-tile label is 3.32:1 in dark on the app's card (the DS G101 family,
  which records 4.61 on its own surface). The colour comes from Teku's Figma.
- **G110 — OPEN, UI round.** The drawn status-bar time "9:41" is very faint in dark on Settings and the onboarding
  steps (seen in captures, not measured; pre-existing on Settings).
  - **CLOSED at Gate 125 (17 Dec 2026):** no drawn 9:41 remains anywhere (R125-1). See `2bj`.
- Recorded, no number: "Step X of 6" is the progress bar's name and is not announced by itself (the heading focus
  announces each step); the step heading is focused on first load only on the dev server, under StrictMode (K2).
- **Hygiene round, priority:** `npm audit` reports 5 (4 high, 1 moderate); six `react-router` advisories published
  1 Dec 2026, fixed in 7.18.3–7.18.5 (installed 7.18.2). Not assessed against this app.

**Next free: section `2bg`, gap `G111`, Teku decision `91`.**

## 2bg. Status at MVP Gate 121 (2026-12-07) — the Flow 12 record; four record slips; a close-check weakness

**Gate 121 wrote `FLOW-12-COMPLETION.md`** and changed no behaviour: no file under `src/` or `public/`, no baseline, no
`package.json` or lockfile; `e2e/harness.ts` changed in comment lines only. State at `mvp-gate120`
(`58b0d0e5740e1ad73805510ab016075b62e4ef54`): 2173 tests in 58 files, 680 baselines (digest
`d0edb53860dc7501b77b55147712d2ad34c77fcad38ee42cf001fc498b2ebc74`), schema v6, DS `v2.19.0`. **This gate opens and
closes no gap; the tally does not move.** G100–G110 stay open (G100–G109 DS round, G110 UI round).

### The four record slips (named by Gate 120 Phase B2, §9)

- **R120-9's reason** (§2bf): it said an init script would "undo a test's own 'Show the welcome again'"; the replay no
  longer clears the flag. Corrected in place to the reason that holds.
- **Two headings said G109:** §2bf's "Correction — the next free gap is G109" and `CLAUDE.md`'s Gate 120 "Corrections"
  bullet. Both bodies already gave G111; the headings now name what they cover.
- **`e2e/harness.ts`'s comment above `ONBOARDED_STORAGE_STATE`** gave the same stale reason. Comment only.
- **The close-check weakness, below.**

### Known tooling weakness — the close-check "expect 0" checks (no G-number: not a DS gap)

`close-check.sh` (Gate 120 Phase B and B2, `D:\Claude\_handoffs\gate120-phaseB2\`) discards git's exit code on the
checks that expect `0` — unstaged, untracked, deleted, working-tree entries, co-author lines. A git command that fails or
is interrupted prints nothing, which the check reads as a real `0`, so that line passes. The neighbouring checks need real
output, so a broken repo still stops the script. **Not fixed in Gate 120's script; fixed in Gate 121's own close script,
written by Gate 121's Phase B.** Related: SIGINT from `timeout` is sometimes ignored, and the script then runs to its
true verdict (Gate 120 Phase B and B2; DS Gate 119 Phase B2).

### Recorded at the close (7 Dec 2026)

- All four close-check modes passed. The first `push` run failed because it ran before Sourcetree's push had landed
  (`origin/main` still read `208c0fa`); the rerun passed. Operator timing, not a defect.
- Netlify published `main@58b0d0e` (Teku's screenshot). The phone walk (Android, Chrome) was all good; TalkBack, the
  installed status strip, Reset data then reload, and WebKit / iOS were not walked.

**Next free: section `2bh`, gap `G111`, Teku decision `91`.**

## 2bh. Status at MVP Gate 122 (2026-12-08) — the Flow 3 record; three Flow 12 wording slips

**Gate 122 finished `FLOW-3-COMPLETION.md`** (an outline since Gate 116 Phase A) and changed no behaviour: no file under
`src/`, `e2e/` or `public/`, no baseline, no `package.json` or lockfile. State at `mvp-gate121`
(`0d687085e48c82b77c12f75477cc91b4ca92764a`): 2173 tests in 58 files, 680 baselines (digest
`d0edb53860dc7501b77b55147712d2ad34c77fcad38ee42cf001fc498b2ebc74`), schema v6, DS `v2.19.0`, 105 tags. **This gate
opens and closes no gap; the tally does not move.**

### Flow 3's gaps, as the record states them (§2bd, §2be; nothing changed here)

G67 closed at Gate 116; G91, G92, G93 opened and closed by DS v2.18.0; G94 never assigned; **G95, G96, G97, G98 and G99
open, DS round.** §2bd's heading names G95 and G96 only and its body says "Would be G97" above the R116-19 line that opens
it; §2be's body says "proposed as G98" above R117-7. Both are read with their later lines, as each section already says.

### The three Flow 12 wording slips (Gate 121 Phase B, `gate121-phaseB\REPORT.md` §3, NITs 1–3)

- **R120-9's line in §2bf** said an init script "would not reach the six specs that navigate without `gotoRoute`". Six
  spec files call `.goto(` directly, but four of them (`dates`, `onboarding`, `persistence`, `settings`) also call
  `gotoRoute`; only `capture-diagnostics` and `ocr` never do. Corrected in place to "would not reach navigations that
  bypass `gotoRoute`", with a dated note. The same in `FLOW-12-COMPLETION.md` §13.
- **`FLOW-12-COMPLETION.md` §5** quoted the copy rule in single quotes; `onboardingCopy.ts:9-10` uses double quotes.
- **`FLOW-12-COMPLETION.md` §10.1** called G110 "faint"; §2bf says "very faint".

### Hygiene list, added

- **git warns `no corresponding .pack` for four `.idx` files** in `.git/objects/pack` (`pack-08d31e82…`, `pack-c7360d98…`,
  `pack-cf12b29a…`, `pack-de69c7cb…`), seen by `git count-objects -v` (which also reports 4 garbage files). Present
  before Gate 121 and harmless to every command so far; to be checked in the hygiene round, not repaired here.
- **The optional completion records for Flows 1, 7 and 8** (ruled optional by the review thread; their history is in
  `CLAUDE.md`).

**Next free: section `2bi`, gap `G111`, Teku decision `91`.**

## 2bi. Status at MVP Gate 123 (2026-12-10) — route-change focus (Decision 63); the DS v2.20.0 re-pin

**Gate 123 moves focus on a route change** (`src/shell/routeFocus.ts`, called by `AppShell`) and re-pins the DS to
`v2.20.0` (`ddd0364291e75809fd6fb9d75f6b87dea0bb0ea8`), whose `HeaderDefault titleAs` and `HeaderBg headingTarget` give
every header screen a page heading (DS Gate 124, which existed for this gate: DS R97-8 (1) recorded that no DS header
renders a heading). State at `mvp-gate122` (`9b836967814606fbf93c517ab06a9b467dab8bbd`): 2173 tests in 58 files, 680
baselines (digest `d0edb53860dc7501b77b55147712d2ad34c77fcad38ee42cf001fc498b2ebc74`), schema v6, DS `v2.19.0`, 106 tags.
After: 2254 tests in 59 files, 680 baselines (unchanged), schema v6, DS `v2.20.0`. **This gate opens and closes no gap;
it proposes one (G111). The tally does not move.**

### The rulings (the review thread, 9 Dec 2026, under Teku's delegation; overturnable)

| | ruling | as built |
|---|---|---|
| R123-1 | Move focus on a route change; no route announcer | `useRouteFocus`; nothing announces |
| R123-2 | The target is the screen's visible title as `<h1 tabIndex={-1}>`, no ring, via the DS opt-ins; the success page's `<h1>` gains `tabIndex`; `/welcome` keeps its own; `/more`'s `ComingSoon` gets a level prop; Home's greeting is the heading, the emoji hidden IF the prop takes a node; the country-picker view opts in | all built; **the `greeting` prop is `string` only, so the emoji stays in the heading** (G111, proposed) |
| R123-3 | DS v2.20.0 first; no stand-in heading | Phase A's visually hidden stand-in is gone |
| R123-4 | A pathname change after a user action; an open modal dialog that holds focus wins; "already inside `<main>`" only with a real case and a test | **the `<main>` half is dropped**: no screen places focus on mount after a path change (every `.focus()` in `src/` read) |
| R123-5 | The new-recipient steps focus the heading on a step change | built, keyed on the step value, after a user action only |
| R123-6 | Back restores the control that left, by `history.state.idx`; else the heading; Forward focuses the heading | built |
| R123-6b | The four drill-down header Backs go back; a first entry replaces with `/finance` on its tab | `backToFinanceTab` |
| R123-6c | Plans and Budget write the tab before pushing a drill-down | `pushFromFinanceTab` |
| R123-7 | Nothing on first load, reload, deep link, the guard, an unknown-id deep link; a click counts | built; T5, T6, T7, T14 |
| R123-8 | The Steward's Tab-after-tap: not built | **recorded for the UI integration round** (the Steward's next touch: focus the newest turn, not the whole log) |
| R123-9 | `document.title` per route: not built | **recorded for the UI integration round** (`index.html:56` is a static "Monarch MVP"; WCAG 2.4.2) |
| R123-10 | One hook in `AppShell`, target found in the DOM | `main h1[tabindex="-1"]` |
| R123-11 | A forward PUSH or REPLACE after a user action scrolls to the top first; POP is the browser's | built; T11 |
| — | The success page's `role="status"` hero stays | stays; the TalkBack walk decides |

### Proposed

- **R123-12 (proposed): onboarding's step-change focus is keyed on the step value.** Its first-run flag was defeated by
  StrictMode's double mount effect on the dev server (Gate 120's K2), so a first load — and the guard's redirect to
  `/welcome` — focused the heading. Built in the prototype; production never had it. If declined, `route-focus.spec.ts`
  T6 must assert the welcome's own heading instead of `<body>` on the dev server.
- **G111 (proposed, DS round): `HeaderBg`'s `greeting` is `string` only**, so a decorative emoji in it — Home's "👋" — is
  part of the page heading's accessible name. A node-typed greeting (or a decorative-suffix prop) would let the app hide
  it. Not opened: a proposal for the thread.

### Found, and recorded

- **Phase B found four test holes in `route-focus.spec.ts` and they were fixed before the commit** (test-only): T16 "a
  Plans commitment" pressed Back before the drill-down rendered (flaked 5 in 15; now waits for the heading, 20 of 20); T8
  could not see a transient heading focus; T3 Forward used no control on Settings; T15 skipped non-default tabs (+9
  tests, 72 -> 81). Mutation set on the fixed spec: 25 of 25 proved, two equivalent by probe. See `CLAUDE.md` Gate 123.
- **Phase A's census slip on `gate120-fix`** (Phase A `REPORT.md` §2.6): a failed `sed` path substitution ran
  `census-modules.ps1 create` against `D:\Claude\_handoffs\gate120-fix\census`, re-creating 93 + 158 junctions there;
  Phase A removed them with `rmdir` (0 left). Whether that old census had junctions before is unknown. Phase A2's copy of
  the script takes its base as a required parameter and refuses any path outside `gate123-phaseA2`.
- **A drill-down reached from the Steward** now goes Back to the screen the sheet was opened over (its history), not to a
  new Finance Overview entry — a consequence of R123-6b.
- **The census needs a real `npm install` for a re-pin**; a node_modules of junctions would let `npm` write through them
  into the repo's. Phase A2 ran `npm ci` then the by-name install in the census, and lent that census's packages to the
  prototype census by junction.

**Next free: section `2bj`, gap `G111` (proposed above, not opened), Teku decision `91`.**

## 2bj. Status at MVP Gate 125 (2026-12-17) — no fake status bar (R125-1 … R125-7); the DS v2.21.0 re-pin

**Gate 125 removes the drawn device status bar from every screen** and re-pins the DS to `v2.21.0`
(`dee225bf3d8f5aed941209a0380274ae0431681a`), whose `HeaderBg statusBar="system"` drops `HeaderBg`'s own status row (DS
Gate 126, which existed for this gate). State at `mvp-gate123` (`1c62a7dc50bf4b11304e08e837f351fdffc45b7b`): 2254 tests
in 59 files, 680 baselines (digest `d0edb53860dc7501b77b55147712d2ad34c77fcad38ee42cf001fc498b2ebc74`), schema v6, DS
`v2.20.0`, 107 tags. After: 2379 tests in 60 files (2378 at Phase A2; Phase B's F1 fix adds `status-bar.spec.ts` B5), 680 baselines (676 changed, 0 added, 0 deleted), schema v6, DS
`v2.21.0`. **This gate closes one gap (G110) and opens none. The tally moves by one closure.**

### The rulings (the review thread, 16 Dec 2026, under Teku's delegation; overturnable)

| | ruling | as built |
|---|---|---|
| R125-1 | No fake status bar anywhere in the app; the DS `StatusBar` stays for the showcase | 15 in-flow renders deleted (13 files); Home and Finance pass `HeaderBg statusBar="system"` |
| R125-2 | The top reserve is exactly `env(safe-area-inset-top)`, applied by the shell, keyed on `ChromeConfig.statusBar`; `'artwork'` and `'brand'` surfaces pad themselves | `AppShell.css` / `AppShell.tsx` (`--surface-to-top`); `HeaderBg` (DS); `.mvp-welcome` |
| R125-3 | `HeaderBg` 68 tall at inset 0, row at inset + 8 | DS v2.21.0 |
| R125-4 | The DS change first | DS Gate 126 |
| R125-5 | Keep `apple-mobile-web-app-status-bar-style` = `default` | unchanged |
| R125-6 | **The standard: a screen never draws OS chrome**; the platform draws it, the app reserves exactly what it reports. Supersedes Gate 44-B's "keep the tab's proportions" | recorded in `CLAUDE.md` (Gate 125) and `src/index.css`; the Gate 44 / 44-B sections marked |
| R125-7 | G110 closes; re-sample the artwork strip colour at 375 | `#1a2351` -> `#1c234e` (rgb(28, 35, 78); 430: `#1d2551`); white 15.00:1 |

### Closed

- **G110 — CLOSED at Gate 125 (UI round's item, closed by construction).** "The drawn status-bar time 9:41 is very faint
  in dark on Settings and the onboarding steps": no drawn 9:41 remains anywhere (R125-1), so there is nothing to be
  faint. `status-bar.spec.ts` B1 fails if a `.mn-status-bar` reappears on any route, in any of three contexts.

### History made true by this gate

- **The G18 entry's note "ONE MVP RULE'S FLOOR MOVED"** (DS Gate 46: Gate 44-B's floor went 40 -> 44) is history: the rule
  is gone, there is no floor, and the reserve is the inset.
- **Gate 44-B's 40 px floor** (`min-height: env(safe-area-inset-top)` on the hidden bar) is gone with the bar.

### Proposed

- **R125-8 (proposed): two `e2e/harness.ts` comments that describe the fake bar are left for the hygiene round** —
  `gotoRoute`'s note that the pinned 09:41 agrees with the `StatusBar` time, and the pointer park's mention of
  `.mn-status-bar` on Home and Finance. Both are comments; the code they sit beside is unaffected. **Phase B's N4 joins
  them:** `useStatusBarColor.ts`'s "SEAM IS SOFTENED" paragraph still quotes Gate 44-B's row span "rgb(0,8,20) to
  rgb(159,148,177)" beside the Gate 125 figures. History, left for the same round.

### Found, and recorded

- **`npm audit` reports 6 (2 moderate, 4 high)** after `npm ci` on the re-pinned lockfile, against Gate 120's 5. Hygiene
  round, with the `react-router` patch. **N1 (Phase B, 18 Dec) corrects the split:** 6 = **2 moderate, 3 high, 1 critical**
  (`vite` is the critical one); the total stands.
- **Line endings are counted by bytes.** Phase A2's first append to the CRLF `e2e/harness.ts` left 98 LF lines (a
  mixed file); a byte count found it and it was converted before the final runs.
- **Chromium 151 cannot emulate `display-mode`; `Emulation.setSafeAreaInsetsOverride` sets the real `env()`.** The new
  harness helper `forceStandalone(page, inset)` forces standalone with an init script and proves itself on each use.
- **The welcome moves up 44 px** (headline 346 -> 302 at inset 0). Figma draws the welcome with its own status bar; worth
  Teku's eye in the walk.
- **In a Chrome tab the static `theme-color` `#0358cc` tints the toolbar above a white or black header.** Out of scope;
  recorded.

- **F1 (Phase B, 18 Dec) — the artwork colour is now pinned.** `status-bar.spec.ts` B5 measures the top row of `/` and
  `/finance` at 375 and asserts each channel within 1 of `STATUS_BAR_ARTWORK`; the mutation `#1c234e` -> `#1a2351` failed
  nothing before it and fails B5 now. Test-only: no `src/` file, no baseline. Tolerance 1 because of N2 (one versus two
  device rows reads half a unit of red). A re-sample that moves a channel by more than 1 is a deliberate act: constant and
  record change together. Suite 2379.

**Next free: section `2bk`, gap `G111` (proposed in `2bi`, not opened), Teku decision `91`.**

## 2bk. Status at MVP Gate 127 (2026-12-18) — honest labels (Decision 61; R127-1 … R127-7); the honesty scan

**Gate 127 applies Decision 61 to the older screens** and adds `e2e/honest-labels.spec.ts`, which holds the standard from now on.
State at `mvp-gate125` (`7beb28e19c8e2c9f0b62525511c28574f8e1c710`): 2379 tests in 60 files, 680 baselines (digest
`ba4b28b411c9fe02eecbb8a6cd8f74e175d70ba6fc7be646a38f76ebfcc76206`), schema v6, DS `v2.21.0`, 108 tags. After: 2552 tests in 61
files, 680 baselines (72 changed, 0 added, 0 deleted; digest `14385a3a37f1ba4aa44f751be82d19d72d5dba13cdff64187c11b8324715e092`), schema v6,
DS `v2.21.0`. There is no MVP Gate 126. **No gap is opened or closed, so the tally does not move; one gap is proposed (G112).**

### The rulings (the review thread, 18 Dec 2026, under Teku's delegation; overturnable)

| | ruling | as built |
|---|---|---|
| R127-1 | The education panel's title and the link that opens it: "How this saving was found"; the line under the title: "Your current price compared with the offer's price", **shortened by Teku on 19 Dec to "Your current price against the offer's price"** (the ruled line needs 346 px and wrapped in the 311 px panel) | `InsightEducationModal.tsx`, `SmartInsightModal.tsx` |
| R127-2 | The "Ai Image" badge stays. **Teku, 18 Dec 2026: the Bali Trip and Emergency Funds photos are AI-generated.** Allow-list that exact string | the scan's allow-list; `public/media/goals/README.md` |
| R127-3 | Keep "patterns linked to common scams". "Automated Savings" and "quickly and securely" go to the UI integration round | recorded below |
| R127-4 | Keep the bulb-and-sparkle glyph (`icon_aiinsights`): drawn; the claim lives in the words | unchanged |
| R127-5 | The scan: whole allowed strings with a reason each, both spellings of personalised, source strings as well as rendered states | `honest-labels.spec.ts`, 173 tests |
| R127-6 | G88 stays out; it is the next gate, straight after Gate 127 | G88 stays OPEN |
| R127-7 | The Academy tile becomes "Insights" | `academy.ts` |

### Proposed

- **G112 (proposed; MVP copy, not a DS gap) — the savings education panel still describes a review that does not happen.**
  `InsightEducationModal.tsx`: "Monarch reviews your recurring bills to find potential ways you could save", and "What Monarch
  Checks" lists "Payment frequency (monthly bills)" and "Publicly available promotions". The app holds one typed offer
  (`offers.ts`) and reads only the plan's price. Drawn copy (`1266:14342`). Decision: rewrite it to what is true, or build it.
  Numbered G112 because `2bi` already proposes G111 for another item.
  *(Resolved at Gate 128, R128-6: the copy was rewritten to what is true.)*

### For the UI integration round (R127-3)

- The Academy tile "Automated Savings": auto-save is a stored setting; nothing runs on a schedule.
- The Transfer sheet's "Transfer money or crypto to others quickly and securely." Onboarding's own copy rule is no "secure".

### G88, measured for its gate

All three Home cards fail (`part1\g88.mjs` in the hand-over): two false, one not computable; the figures are in `CLAUDE.md`,
Gate 127. Its copy is painted only in the four `index-*` baselines. The app already derives figures that could feed true cards:
the monthly spending comparison, the commitments due, and the offer's monthly saving.

### Found, and recorded

- **The savings education modal is taller than a short screen, and nothing caps it (G33's family; older than this gate).** Its card
  is 826 px, unchanged by this gate. At 375 x 667 its ✕ is 59 px above the viewport and "Got it" starts 13 px
  below it, so neither can be tapped. The receipt viewer and the fraud alert carry the capped workaround
  (`max-height: 100%`, a scrolling content area); this modal does not. For the UI integration round, or sooner.
  *(R127-8, 19 Dec 2026, placed it in the G88 gate; fixed at Gate 128, R128-9.)*
- **Gate 112's 28–32 baselines were 72.** Flow 3's 44 Steward captures show Home's third tile below the sheet.
- **`spotlight-budgets.png` still shows a drawn "9:41" bar** (a picture of the Budget tab from before Gate 125).
- **The three recipient photos of Decision 24A are AI-made and carry no label**, where the goal photos do.

**Next free: section `2bl`, gap `G113` (`G111` proposed in `2bi`, `G112` proposed here; neither opened), Teku decision `91`.**

## 2bl. Status at MVP Gate 128 (2026-12-22) — honest insights (R128-1 … R128-11); G88 closed, G112 resolved

**Gate 128 makes the insights true and closable on a short phone.** State at `mvp-gate127` (`04d67dbd8b6846ed7430e76c3db5408e7701848f`): 2552 tests
in 61 files, 680 baselines (digest `14385a3a37f1ba4aa44f751be82d19d72d5dba13cdff64187c11b8324715e092`), schema v6, DS `v2.21.0`, 109 tags. After:
2574 tests in 62 files, 680 baselines (16 changed, 0 added, 0 deleted; digest `614b510bf170a202da4f381a51310b665b61b2f5ac0ca53e945cb00473e7939f`),
schema v6, DS `v2.21.0`. **This gate closes one gap (G88) and opens none. The tally moves by one closure.** G112 was proposed in `2bk` and never opened;
it is resolved here and its number is not reused.

### The rulings (proposed in Phase A Part 1; all eleven accepted by Teku, 22 Dec 2026)

| | ruling | as built |
|---|---|---|
| R128-1 | Home card 1 is derived from the stored offer | `homeInsights`, `offer-saving`: "RM 50.00 less" |
| R128-2 | Card 2 is the monthly total of the commitments, with no due date | `commitments`: "RM 2,055.00" |
| R128-3 | Card 3 is the Steward's spending comparison, in a neutral colour | `spending`: "RM 686.09 spent" |
| R128-4 | The links open the Internet commitment, the Plans tab and the Transactions tab; Back returns to Home | `HomepageScreen.openInsight` |
| R128-5 | "See all" on Insights raises "Coming soon."; the dead one on Transactions goes to the UI integration round | `HomepageFiat.tsx` |
| R128-6 | The education panel states the comparison and what it leaves out | `savingExplained`, `SAVING_NOT_DONE` |
| R128-7 | The offer is called a sample in all four places | `sampleOfferName`, card 1, the panel |
| R128-8 | "Suggested" becomes "Offer" | `SmartInsightModal.tsx` |
| R128-9 | R103-19's cap on both savings modals, the paragraph margins reset, 2 px under the insight's link | `finance.css` |
| R128-10 | The scan catches "A.I" and "intelligence" and has a self-test; CSS `content` stays unread | `honest-labels.spec.ts` S1, S4, S5 |
| R128-11 | Dated notes for R127-8, G112 and the "three clean runs" line | `CLAUDE.md`, `2bb`, `2bk` |

### Closed and resolved

- **G88 — CLOSED.** Home's cards are computed from the user's records.
- **G112 — RESOLVED (never opened).** The panel describes the comparison that is made, not a review that is not.

### G33 now has three app-side copies

`.mvp-receipt-viewer-modal` and the savings pair (`finance.css`), and `.mvp-risk-modal` (`transfer.css`). **All three are deleted at the re-pin after the DS closes
G33.** Six modals have needed the cap so far, which argues for G33 going early in the DS round.

### For the DS round

- **`CardSmartInsights` does not reset its `<p>` margin**: the card renders 152 px where Figma draws 112. Fixing it moves 52 MVP captures.
- **`CardSmartInsights` has no accessible name for its link**: a row of cards reads "View, View".

### For the UI integration round

- Home's Transactions "See all" does nothing.
- The offer's picture prints "Offer Period: 1 - 31 October 2026", which has passed.

### For the hygiene round

- One shared non-breaking helper instead of two (`insights.ts`, `StewardSheet.tsx`).

**Next free: section `2bm`, gap `G113` (`G111` proposed in `2bi`, not opened), Teku decision `91`.**

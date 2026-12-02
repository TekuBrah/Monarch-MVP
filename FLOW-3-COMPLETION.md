# Flow 3 — Monarch Steward — completion record (OUTLINE)

**This is an outline drafted at Gate 116 Phase A. The record itself is written at the Flow 3 completion gate**, from
disk, after the build and its Phase B. Every figure below that is not marked `[to fill]` was measured in the Gate 116
census and must be re-derived before it is copied into the finished record.

## 1. What Flow 3 is

- The Monarch Steward: a bottom sheet over the current screen, opened by the FAB on `/`, `/finance`, `/more` and
  `/academy`. Deterministic answers over the user's own data, or fixed honest copy. No model, no backend, no API key,
  nothing that costs per use, no AI label, no network call.
- Figma section `1266:14407`: `14409` welcome, `14410` spending answer, `14412` refusal, `14411` search.

## 2. The surfaces

- The sheet (`src/steward/StewardSheet.tsx`, `steward.css`): `Sheet headerTone="ai"`, the Monarch mark in
  `headerTitleLeading`, title centred (Decision 74); the welcome (greeting, subtitle, Decision 69's disclosure, two chip
  groups); the `role="log"` thread of `ChatBubble`s; the composer (a `Field` and a send `IconButton`, no mic).
- The answer kinds: spending, reduce, week, budgets, goals, increase-options, increase, refusal, search, fallback.
- `/steward` removed (Decision 67).

## 3. How it works

- The matcher (`matchIntent`): fixed phrases, then ordered keyword rules; investment first. A miss -> search -> fallback.
- The derivations (`derive.ts`): `stewardAnchorDay`, `spendingComparison`, `topCategoryInWindow`, `budgetSummary`,
  `goalProjection`, `projectionWithExtra`, `allocation`, `searchAll`, `normaliseQuery`, `matchIntent`.
- The thread holder (`StewardProvider`, above the router; Decision 66). Answers are snapshots computed at ask time.
- History: the sheet is an entry (`{ steward: true }`); a destination replaces it; a same-route destination remounts
  through `stewardVisit` (R116-10); the Academy tab handover (R116-11).

## 4. The data and the seed's figures

- `src/data/steward.ts` (data only, outside the fingerprint).
- Seed results: anchor 2026-09-12; Q1 RM 686.09 vs RM 935.33 (−26.65%, no category rose); the week 06–12 Sept RM 180.35
  (Groceries RM 157.75, 87.47%, printed "87%"); budgets RM 2,608.83 / 65% and RM 123.76 / 87%, both 30 Aug – 20 Sept 2025; Bali 16
  months at RM 250 auto-save (12 / 8 / 6 with +100 / +250 / +500), after target; Emergency 1 month at RM 1,400 average
  (Jun–Aug 2026); allocation RM 481,038.84 = net worth; search "Bi" -> Aeon Big, Bio Lab Laboratories, Bitcoin. `[to fill:
  re-derive]`

## 5. Decisions and rulings

- Decisions 64–75 (Teku, 26 Nov 2026), R113-1…4, R116-1…6 and R116-8 (the Gate 116 prompt), R116-7 and R116-9…13
  (Phase A's proposals, accepted by the review thread 28 Nov), and R116-14…18 (the review thread, 28 Nov). All
  overturnable.

## 6. Standards Flow 3 establishes

- A sheet that is a history entry over any route; a same-route destination remounts by a visit key.
- Decision 70's no-instruction test over data and rendered copy.
- Answers name their dates; ranges through `format.ts`.
- Percentages at the drawing's precision, half away from zero: whole in sentences and rows, one decimal in the
  allocation legend (R116-14).
- Spending colours are the drawn ones (a rise green, a fall red): the ruled inversion (R116-15) needs a DS
  `TrendIndicator` sense that does not exist. Would be G97 (DS round).
- A Steward link names its route as `href` and handles the click in-app (R116-18).

## 7. Figma-to-code lineage and deviations

- Header centred (74); typos fixed (75); placeholder shortened to "Ask about spending, or search" so it fits at 375
  (R116-16); donut 96 vs 100; legend dots 16 vs 12; follow-up and
  welcome rules (R116-9); the drawn "Your biggest increases" never shows on the seed (no category rose); the drawn
  BNB / Bilibili / Biogen / "Big Pharmacy" are not offered (they do not exist in the data). `[to fill]`

## 8. Open and deferred

- G95, G96 (DS round); G62 recurs in search; the 2025 budget periods (seed re-dating); dark list-row
  border; reload with the sheet open reopens it empty. `[to fill]`

## 9. Gate list

| gate | repo | what |
|---|---|---|
| 114 | MVP (no commit) | the Flow 3 investigation |
| 115 | DS | v2.18.0: `ai` tone, `PromptChip`, `ChatBubble`, three tints (G91–G93) |
| 116 | MVP | the Steward; DS v2.18.0 `[to fill: Phase B and commit]` |

## Addendum — Gate 117 (30 Nov 2026): polish from the phone walk

Insert-only; the outline above is left as drafted. `CLAUDE.md` "Steward polish (Gate 117)" and register `2be` carry the
detail.

- **R117-1** (supersedes part of R116-2): a typed send, or a chip from a keyboard, puts focus in the composer; a clicked
  or tapped chip puts it on the thread, so no phone keyboard opens over the answer.
- **Decision 76 = B:** suggestion chips are tinted blue, below the reply, one group "Suggested questions"; the
  fallback's six left the bubble. §7's "follow-up" chips are no longer Figma's outline (`1266:14410`, a deviation).
- Figures: tests 2050 in 57 files, `e2e/steward.spec.ts` 64; 632 baselines, 28 changed.
- Open: the tinted chip's edge under 3:1 (G95 in dark); assistive-technology activation reads as keyboard; a focused
  DS `Field` is 2px taller, so the sheet moves 2px with the composer's focus (register `2be`, proposed as G98).

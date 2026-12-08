# Flow 3 — Monarch Steward — completion record

**Flow 3 is the Monarch Steward: the round button on Home, Finance, More and the Academy opens a bottom sheet over the
current screen, where the user taps one of five questions or types one, and gets an answer worked out from their own
Monarch data by fixed rules.** It compares this month's spending with last month's, says where this week's money went,
reads the budgets and the savings goals, shows what a larger monthly saving would do, refuses investment advice while
showing the real allocation, and searches the user's own records. There is no model, no backend, no key and no network
call. (Figma Section `1266:14407` "Monarch Assistant", six frames, file `v9MI8jxTaXiJA234Hkanlf`.) It was built in two MVP
gates, `mvp-gate116` and `mvp-gate117`, after an MVP investigation (Gate 114) and one DS release, **v2.18.0** (DS Gate
115). **There is no MVP Gate 114 or 115 commit: 114 was investigation only and 115 is the DS gate.** The last build gate
is `mvp-gate117` at `208c0fa01d703645982bbc90c78571069428d778`. This file records where the flow stands at that commit.
Gate 122 (this document) changed no code.

**This file was an outline until Gate 122.** Gate 116 Phase A drafted it with `[to fill]` markers (four markers, plus
the word in its own preamble); Gate 117 added an addendum. Gate 122 filled every marker, folded the addendum into the
body (§2.4, §5.3, §8, §9) and lists every correction to the outline's text in §12.

Every figure below carries one of three labels. **[disk]** — derived at Gate 122 from the repository (`git`, the source,
the committed baselines, `npx playwright test --list` run on `git archive` copies of the two tags) or read from a file
named in the same sentence. **[verified]** — Teku's own terminal output. **[reported]** — a session, a hand-over report
or Teku said so, and it could not be re-derived without running the suite, a build, a browser or Figma. §15 lists every
premise of the Gate 122 brief that disk qualified.

The per-gate detail lives in `CLAUDE.md` (the "Flow 3 — the Monarch Steward" and "Steward polish (Gate 117)" sections)
and in the gap register §2bd and §2be. The DS side lives in the DS repo's `CLAUDE.md` (Gate 115) and `CHANGELOG.md`
(v2.18.0). The hand-over reports are in `D:\Claude\_handoffs\gate114-phaseA\` to `gate117-phaseB\`. This file is the
summary to read first.

**Rule for this file:** it holds no text, figure or hash taken from a receipt photograph. Every name and amount below
comes from the seeded fixtures (`src/data/*.ts`) or the drawn frames, and is fictional.

**Where a ruling is attributed, the attribution is the source's own.** Rulings numbered `R11x-n` are the review
thread's (overturnable by Teku); decisions numbered without an `R` are Teku's, delegated where the source says so. Where
this file and the register differ, the register governs.

---

## Contents

1. [State at a glance](#1-state-at-a-glance)
2. [What Flow 3 is — scope and surfaces](#2-what-flow-3-is--scope-and-surfaces)
3. [How it works — the sheet, history, the matcher, the thread](#3-how-it-works--the-sheet-history-the-matcher-the-thread)
4. [The data, and the seed's figures](#4-the-data-and-the-seeds-figures)
5. [The honesty rules, the decisions and the rulings](#5-the-honesty-rules-the-decisions-and-the-rulings)
6. [Standards established](#6-standards-established)
7. [Figma-to-code lineage](#7-figma-to-code-lineage)
8. [Deviations from Figma](#8-deviations-from-figma)
9. [Deferred and open items](#9-deferred-and-open-items)
10. [Open decisions — Teku's](#10-open-decisions--tekus)
11. [Verification and the walks](#11-verification-and-the-walks)
12. [Corrections to the record](#12-corrections-to-the-record)
13. [Process lessons](#13-process-lessons)
14. [What Flow 3 hands on, flow status, and the gate list](#14-what-flow-3-hands-on-flow-status-and-the-gate-list)
15. [Premises of the Gate 122 brief that disk qualified](#15-premises-of-the-gate-122-brief-that-disk-qualified)

---

## 1. State at a glance

| | at `mvp-gate113` (Flow 3 start) | at `mvp-gate116` | at `mvp-gate117` |
|---|---|---|---|
| tests | 1903 in 56 files [disk, `--list`] | **2031 in 57** [disk, `--list`] | **2050 in 57** [disk, `--list`] |
| of which `steward.spec.ts` / `transfer.spec.ts` | — / 17 [disk] | **45 / 20** [disk] | **64 / 20** [disk] |
| visual baselines | 592 | **632** [disk] | **632** [disk] |
| baseline digest (standing command) | `c86ebe63dba48063334d44137e19a2370f22b317a42c58b133aaf0a7d7932ef6` [disk] | `6190065f4a043fe84b4376022a551a1b9b3d5d702732eed716778d39c6cb82e0` [disk] | `e83a9486fd875bfa911870e743e7f60263adc49eadebe5706e26a74000b278bc` [disk] |
| walk states (\|WALK\|) | 148 | **158** = 632 / 4 [disk]; 37 routes + 9 tabs + 100 overlays + 12 stores [reported, the section-header sweep] | 158 |
| routes (`ROUTES`) | 38 | **37** (`/steward` removed) [reported] | 37 |
| DS pin | v2.17.0 (`17972f28…`) | **v2.18.0** (`21d60136e2f0c75bb7c2567bbce696ac02bf0321`; `package.json:28`, lock `resolved`) [disk] | v2.18.0 [disk] |
| stored schema | v6 | **v6, unchanged** (`SCHEMA_VERSION = 6`, `src/persistence/schema.ts:79`) [disk] | v6 [disk] |
| `lint:tokens` | 139 files, 5 exemptions | **146 files, 5 exemptions** [reported, Gate 116 Phase B2 §3] | 146 / 5 [reported, Gate 117 build §4] |
| git tags (after the gate's own tag) | 101 | **102** [disk] | **103** [disk] |
| DS tests / files | 1,568 / 87 (v2.17.0) | **1,731 / 92** (v2.18.0) [reported, DS `CHANGELOG.md`] | — |

Gate 116 added `transfer.spec.ts` B13–B15 with the G67 fix (17 → 20) [disk].

**Flow 3's own footprint** (`git diff-tree -r --no-renames`) [disk]:

| commit | paths | of which PNGs |
|---|---|---|
| `mvp-gate113` -> `mvp-gate116` | **75**: 53 added, 18 modified, 4 deleted | 48: 44 added (`index-steward*`), 4 deleted (`steward-*`) |
| `mvp-gate116` -> `mvp-gate117` | **36**, all modified | 28 modified |

147 tests added over the flow (1903 → 2014 at Phase A2 → 2031 after the fix before the Gate 116 commit → 2050 at Gate
117). One new spec file (`e2e/steward.spec.ts`, 64 tests at `mvp-gate117`). The DS re-pin alone moved 0 of 592
baselines [reported, Gate 116 Phase A §2].

**The thing to know first.** The Steward stores nothing. Its question set, copy and keyword table are one data file
(`src/data/steward.ts`, outside the seed fingerprint), every figure in an answer is derived from the user's ledger,
budgets, goals and holdings at the moment the question is asked, and the conversation lives in memory until a reload.
No schema change, so **no tester's data was reset**. It is not an AI and says so on its welcome.

---

## 2. What Flow 3 is — scope and surfaces

### 2.1 Scope

**Built:** the sheet from the button, the welcome, five question chips and two follow-ups, typed questions matched by
keywords, a search of the user's own records, an honest fallback, the investment refusal with the real allocation, the
conversation for the app session, and links out of the answers to the screens they name (21 destinations were walked
in the Gate 116 Phase B2 live check [reported, §11.3]). **Not built, and why:**

- **No language model, no backend, no API key, nothing that costs per use, no network call** — the locked constraint the
  Gate 114 brief set; Decision 64 = B is what an honest app can do without one. Teku's earlier inventory note about a free
  model "setup" is superseded by that constraint [reported, Gate 114 §4].
- **No mic** (Decision 71 = S): browser speech recognition sends audio to a third party.
- **No investment ideas** (Decision 72 = U): the drawn ETF and dollar-cost-averaging rows read as advice.
- **No adviser hand-off** (Decision 73 = X): Monarch has nobody to hand off to, so the line is a plain sentence.
- **No stored conversation** (Decision 66 = H).
- **No `/steward` route** (Decision 67 = J): the page that said "Coming soon." is gone, and an old bookmark renders a blank
  page, like any unknown route (the app has no catch-all) [reported, Gate 116 Phase B §7].

### 2.2 How it opens

The button (the shell's FAB, `IconObject color="ai"`, named **"Open Monarch Steward"**: `STEWARD_OPEN_LABEL`,
`src/data/steward.ts:100`, used at `src/shell/AppShell.tsx:141` [disk]) shows on **`/`, `/finance`, `/more` and
`/academy`** only (R116-4). It is an action, not a route: it opens the sheet over the screen you are on. ✕, Escape, the
scrim and the phone's Back button close it, and focus returns to the button.

### 2.3 The sheet

`src/steward/StewardSheet.tsx` and `steward.css`, composed of DS parts only:

| part | what the user sees | DS |
|---|---|---|
| header | "Monarch Steward", centred, the Monarch mark before it, on the blue-to-violet gradient | `Sheet headerTone="ai"`, `headerTitleLeading` (v2.18.0, G91) |
| welcome | "Hi, I’m your Steward"; the subtitle; **the disclosure line** (§5.1); "Want a quick overview?" with three blue chips; "Planning ahead?" with two green chips | `PromptChip` tinted, `sizing="fill"` (G92) |
| thread | the user's question in a blue bubble on the right; the answer in grey bubbles on the left | `ChatBubble` (G93) in a `role="log"` region |
| suggestions | under an answer, right-aligned, pale blue (navy in dark), one group named "Suggested questions" | `PromptChip` tinted blue, hug (Decision 76) |
| composer | a text field, "Ask about spending, or search", and a Send button, disabled when the field is empty | `Field`, `IconButton` + `send` |

The welcome shows only while the conversation is empty (R116-9).

### 2.4 What it answers

| ask | answer, worked out from | where it can lead |
|---|---|---|
| "Am I spending more than last month?" | this month to the newest ledger day against the same days of last month, purchases only, by category | "View my transactions", "How do I reduce this?" |
| "Where did most of my money go this week?" | the 7 days ending on the newest ledger day, by category | "View my transactions" |
| "How is my budget looking so far?" | each budget's spent and left, for its own dates | "Open Budgets" |
| "Will I reach my savings goal at this rate?" | each goal's remaining amount at its auto-save, or at its average over the last three whole months | "What happens if I increase my monthly savings?" |
| "What happens if I increase my monthly savings?" | the same projection with +RM 100 / +RM 250 / +RM 500, as arithmetic | three amount chips |
| "How do I reduce this?" (follow-up) | **facts only**: which categories rose, by how much, over which named dates (Decision 70) | "Open Budgets" |
| "View my transactions" (follow-up) | an action, not a question: opens the Transactions tab and adds no bubble | — |
| typed: where to invest | **the refusal** (§5.1), the real allocation as a donut and legend, two rows about the user's own money, the adviser sentence | the Emergency Funds goal; the Academy's Wealth Wisdom tab |
| typed: anything that matches a question | that question's answer | as above |
| typed: anything else, two characters or more | **search** over the user's transactions (one row per merchant, newest), held tokens, held stocks and help topics | that row's screen; an undrawn topic says "Coming soon." |
| typed: nothing found | **the fallback**: "I couldn’t find “…” in your transactions, holdings or help topics. I can answer these questions about your Monarch data:", then the six questions as chips | the questions |

**Gate 117's polish** (from Teku's phone walk, 30 Nov 2026):

- **Tapping a chip no longer opens the phone keyboard** over the answer (R117-1). A typed send, or a chip chosen from a
  keyboard, puts focus in the text field; a clicked or tapped chip puts it on the conversation, with no ring.
- **Suggestion chips are readable** (Decision 76 = B): pale blue (navy in dark), below the reply, in one named group. The
  fallback's six questions moved out of its bubble.

### 2.5 Back

The sheet is its own history entry over the screen. **Back closes it; Back after following a destination returns to the
screen and the tab that were under the sheet** (the fix before the Gate 116 commit, §11.3). A deep-linked Academy, or a
recipient picker that is the app's first entry, goes Home on its header Back rather than leaving the app (G67, closed).

---

## 3. How it works — the sheet, history, the matcher, the thread

### 3.1 The sheet is a history entry (Decision 67 = J, R116-4)

The button pushes **the same path** with `{ steward: true }` added to the entry's state (`src/steward/stewardHistory.ts`,
the Gate 93 review-entry shape). ✕, the scrim, Escape and device Back all `navigate(-1)`. The DS `Sheet` returns focus to
the button on close; `steward.spec.ts` B2 holds it over 400 ms (R92-24).

- **A destination replaces the sheet's entry**, so Back from it lands on the screen the sheet was opened over.
- **A destination on the route already under the sheet** (`/finance`, `/academy`) carries a fresh `stewardVisit` number,
  and `AppShell` keys its `Outlet` on it, so the route remounts and its tab initialiser reads the requested tab (R116-10).
  The key changes for nothing else.
- **An undrawn destination** (a help topic with no screen) goes back first, then raises the shell's "Coming soon."
  (R116-7).
- **The Academy tab handover** R109-7 deferred: the Wealth Wisdom row passes `{ academyTab: 'wealth-wisdom' }`, read by
  `requestedAcademyTab` in `AcademyScreen`'s lazy initialiser (R116-11).

### 3.2 The tab under the sheet (the fix before the Gate 116 commit)

The tabs are in-screen state the shell cannot see. Each tabbed screen — Home, Finance, the Academy and the recipient
picker — reports its tab through `useScreenTab(stateKey, selected)` (`src/shell/screenTab.ts`, new at Gate 116), and
`openSteward` writes it into the entry under the sheet before pushing (the Gate 87 shape, from the shell). **A written
tab is kept in step:** if an entry names this screen's tab and it differs from the tab in force, the entry is replaced
(no new history entry, every other key kept). An entry that names no tab is left alone, so Gate 69's "switching tabs
writes nothing" still holds there. The Academy's and the picker's header Back read the history index (`idx === 0`), not
`location.key`, because a replaced entry gets a new key.

### 3.3 The matcher (Decision 64 = B)

`normaliseQuery` lowercases, strips punctuation, drops a simple plural and maps synonyms (`STEWARD_SYNONYMS`). Then
`matchIntent` (`src/data/derive.ts:3796` [disk]) reads, **first wins**:

| order | rule | answer |
|---|---|---|
| 0 | the phrase "where should i put" | the investment refusal |
| 1 | `invest` (investing, investment, invested, etf, portfolio, bonus) | the investment refusal |
| 2 | `reduce` (cut, decrease, lower), unless `increase` | reduce |
| 3 | `increase` / `more` / `add` **and** `save` | increase savings |
| 4 | `goal` (goals, target, reach) | goals |
| 5 | `budget` | budgets |
| 6 | `week` | the week |
| 7 | `spend` / `money` **and** `month` / `more` / `less` / `compare` | spending |
| 8 | the phrases "last month", "this week" | spending / the week |
| — | anything else | `null` |

[reported, Gate 116 Phase A §3; each row is pinned by `steward.spec.ts` N2–N3 and by Phase B2's mutations K1–K5, K2b,
K3b]. **A miss returns `null`, never a guess**: the sheet then searches (`searchAll`), and if that finds nothing gives the
fallback.

### 3.4 The thread (Decision 66 = H)

One app-level, in-memory holder, `StewardProvider` (`src/steward/StewardProvider.tsx`), mounted in `main.tsx` **above
`BrowserRouter`** and inside `BudgetsProvider`, because it reads `useAccounts()` and `useBudgets()`. Three writers:
`askIntent` (a chip), `askText` (typed; an empty field sends nothing) and `askExtra` (Q5's amounts). **A turn's answer is
a snapshot computed at ask time**: a later write does not rewrite an old answer, and a new question sees the write
(Gate 116 Phase B's survivor M33, now pinned by B19). The thread survives navigation and closing the sheet; **a reload
clears it** (B6); a reload with the sheet open reopens it empty, and Back still closes it (B7). Nothing is stored and
nothing typed is kept.

### 3.5 Focus (R116-2 as superseded by R117-1)

| how the turn was asked | focus goes to |
|---|---|
| typed, Enter or the Send button | the composer (the keyboard is already open) |
| a chip from a keyboard (Enter or Space) | the composer (a hardware keyboard opens nothing) |
| a chip clicked or tapped | the thread (`role="log"`, `tabIndex={-1}`, no ring) |

The decision is the click's `detail`, read by `onClickCapture` on the sheet body (`StewardSheet.tsx:207` [disk]): a mouse
click or touch tap reads 1, Enter, Space and a script's `element.click()` read 0 [reported, Gate 117 Phase A §2]. So an
activation synthesised by assistive technology is treated as a keyboard one (R117-2). After a send the content scrolls
so the new turn starts at the thread's top padding.

---

## 4. The data, and the seed's figures

### 4.1 `src/data/steward.ts`

Data only, outside `seedFingerprint`, so it resets no tester: the two question groups and their five chips plus "How do I
reduce this?"; every fixed string (greeting, subtitle, the disclosure, the placeholder, labels, the refusal, the two idea
rows, the adviser sentence, the search intro and groups, the fallback, "Open Budgets", the Q5 note); the keyword table
(`STEWARD_SYNONYMS`, `STEWARD_RULES`, `STEWARD_PHRASES`); `STEWARD_INSTRUCTION_WORDS`; Q5's amounts 100 / 250 / 500.
Answers are built by `src/steward/answers.ts` (pure: an intent, a text or an amount -> an answer record).

### 4.2 The derivations (`src/data/derive.ts`, pure, Node-tested in `steward.spec.ts` N4–N9)

| function | line [disk] | rule |
|---|---|---|
| `stewardAnchorDay` | 3309 | the newest ledger row's date (Decision 65 = E; the same extremum as `ledgerNow`) |
| `spendingComparison` | 3390 | the 1st of the anchor month to the anchor day, against the same days of the month before (its last day when that month is shorter); purchases only |
| `topCategoryInWindow` | 3445 | the 7 days ending on the anchor day |
| `budgetSummary` | 3475 | the Budget tab's own figures, each with its own dates (R116-8) |
| `goalProjection` | 3536 | auto-save when on; else the average over the 3 whole months before the anchor month; none -> no projection (R116-5) |
| `projectionWithExtra` | 3574 | the same with +RM 100 / 250 / 500 (R116-6) |
| `allocation` | 3640 | net worth by kind, goals included; a slice worth nothing is left out |
| `searchAll` | 3720 | word-prefix over ledger merchants (newest row each), **held** tokens, held stock lines and Academy tiles; at least 2 characters; at most 5 a group |
| `normaliseQuery`, `matchIntent` | 3775, 3796 | §3.3 |

### 4.3 What the seed shows

Each figure below is pinned as rendered text in `e2e/harness.ts`'s `STEWARD_ANSWERS` (lines 3811–3831 [disk]), which every
clean run asserts; the unrounded values were re-derived two ways by Gate 116 Phase B and B2 [reported, B2 §5 "ALL FIGURES
MATCH"].

| question | on the seed |
|---|---|
| anchor | **2026-09-12** |
| spending | **RM 686.09** (01–12 Sept) against **RM 935.33** (01–12 Aug): −26.65%, printed **"27% less"**; no category rose (Groceries −24%, Dining & Leisure −72%, Bills and Others flat) |
| the week | 06–12 Sept **RM 180.35**: Groceries **RM 157.75** (87.47%, printed "87%"), Dining & Leisure RM 22.60 ("13%") |
| budgets | Monthly Budget **RM 2,608.83** of 7,500.00, **65% left**; Entertainment **RM 123.76** of 1,000.00, **87% left**; both **30 Aug - 20 Sept 2025** |
| goals | Bali Trip RM 3,960.00 to go at the RM 250.00 auto-save: **16 months**, after the 20 Dec target. Emergency Funds RM 960.00 to go at the June–August 2026 average of RM 1,400.00: **1 month**, before the 30 Jun 2027 target |
| +RM 100 / 250 / 500 | Bali **12 / 8 / 6** months; Emergency still 1 |
| allocation | **RM 481,038.84** = net worth: Fixed Deposit 31.2%, Stocks 20.5%, Crypto Wallets 22.3%, Unit Trust 10.8%, Cash 8.9%, PRS 2.5%, Gold 0.4%, Savings Goals 3.3% |
| search "Bi" | Aeon Big (29 Aug, −RM 316.78), Bio Lab Laboratories (14 Mar, −RM 268.00), Bitcoin (0.098279 BTC, RM 46,059.31, +10.2%); no stock, no help topic |

**Percentages print at the drawing's precision (R116-14):** whole percent in sentences and rows, one decimal in the
allocation legend, half away from zero (`formatPercentWhole`, `formatPercentTenth`, `src/data/format.ts`). The derivations
stay unrounded. A holding's change keeps "+10.2%"; a budget's "65% left" is the Budget tab's own floored figure.

**Ranges print through `format.ts`** (the 14B year rule), so "01 Sept - 12 Sept", not Decision 65's example "1–12 Sept vs
1–12 Aug 2026". A figure or a date never breaks across a line: the sheet swaps the spaces inside "RM 686.09" and "12 Sept"
for non-breaking ones.

---

## 5. The honesty rules, the decisions and the rulings

### 5.1 The honesty rules, and where each is enforced

| rule | enforced by | pinned by |
|---|---|---|
| **Fixed rules, not a person and not an AI** | the disclosure under the welcome subtitle, `src/data/steward.ts:108`: "Steward answers from your Monarch data using fixed rules. It isn’t a person or an AI, and it doesn’t give financial advice." (Decision 69 = N) [disk] | `steward.spec.ts` (Phase B2's C3); the welcome baselines |
| **No "AI" in any label** | the button's name "Open Monarch Steward" (`steward.ts:100`); the title "Monarch Steward" (Decision 68 = L). The gradient stays: it is the DS's brand tone, not a label | Phase B2's C4; the live checks found "AI" on screen only inside the disclosure's "It isn’t a person or an AI" [reported] |
| **No financial advice** | the refusal, `steward.ts:122`: "I can’t give personalized investment advice, but I can help you explore options based on your goals and current holdings."; only two idea rows, both about the user's own money (Decision 72 = U); the adviser line, `steward.ts:133`: "For personal investment advice, speak to a licensed adviser.", a sentence, not a control (Decision 73 = X) | B5; the refusal baselines, including `steward-refusal-end` (R116-17) |
| **Answers state facts, never instructions** (Decision 70 = P's condition) | `STEWARD_INSTRUCTION_WORDS` (`steward.ts:246`): should, try, consider, cut, reduce your, we recommend, recommend, you need to, you must, avoid, stop, spend less, matched as whole words | N10 scans every string in the data module and every string in the sheet's syntax tree; B12 scans every rendered answer, including a new goal's "no rate to project" answer (Phase B's survivor M19) |
| **Nothing unheld is offered** | `searchAll` reads held tokens and held stock lines only | N9 (Phase B's M20, B2's D11) |
| **A miss is not a guess** | `matchIntent` returns `null`, then search, then the fallback | N3 (S4, K4) |
| **No model, no backend, no key, no network call** | `src/steward/` and `src/data/steward.ts` contain no `fetch(`, `XMLHttpRequest`, `localStorage`, `sessionStorage` or `indexedDB` [disk, grep]; no dependency was added (`package.json` changed only the pin) [disk] | the live checks: 0 requests off the dev server [reported, Gate 116 Phase B §7 and B2 §7] |
| **Nothing stored** | `StewardProvider` is `useState` in memory; no schema change | B6 (a reload clears the thread; T2 proves it is not in `sessionStorage`) |

### 5.2 Teku's decisions 64–76

64–75 are Teku's, 26 Nov 2026, against Gate 114's forks F1–F10, F12 and F13 (`gate114-phaseA\DECISIONS.md`; F11 and F14
were Claude's, §5.3); 76 is Teku's, delegated,
30 Nov 2026. All overturnable. The wording below follows the register §2bd and §2be. [disk]

| # | decision | one-line reason |
|---|---|---|
| **64 = B** | question chips, plus typed text matched to the same questions by keywords; no match: search the user's records; nothing found: an honest fallback | the only option that honours all four drawn conversations, and every step is deterministic and testable |
| **65 = E** | "last month" and "this week" anchor on the newest ledger row, compare equal day counts, name the ranges | the existing app anchor (Gate 85's 4A); a partial month against a full one misleads |
| **66 = H** | the thread lives for the app session in memory; a reload clears it; no schema change | Teku's existing inventory ruling; nothing typed is stored |
| **67 = J** | a bottom sheet over the current screen; the button is an action; `/steward` removed | as drawn; the Gate 92 Transfer-sheet precedent |
| **68 = L** | "Monarch Steward"; the button reads "Open Monarch Steward"; no "AI" in any label; the gradient stays | the drawn name makes no AI claim (Decision 36's rule for a rule-based feature) |
| **69 = N** | one undrawn line under the welcome subtitle (§5.1) | say plainly what it is: not a person, not an AI, no advice |
| **70 = P** | all seven questions answered from data, the refusal with the real allocation, real search; **"How do I reduce this?" states facts only and links to Budgets** | every drawn figure was stale or invented; computed figures only |
| **71 = S** | placeholder "Ask about your spending, or search"; no mic | "Ask me anything" overpromises; speech recognition leaves the device |
| **72 = U** | under the refusal only "Increase emergency savings" and "Learn more in Monarch Academy" | ETF and dollar-cost-averaging rows read as investment guidance |
| **73 = X** | the adviser row is a plain sentence | there is no adviser to hand off to |
| **74 = AB** | the DS `Sheet` with `headerTone="ai"`, the mark before a **centred** title | keeps the Gate 74-B rule for every overlay; overrides Figma's left alignment |
| **75 = AC** | the drawn typos fixed in the app, each a recorded deviation | — |
| **76 = B** | suggestion chips tinted blue, below the reply, one group "Suggested questions"; the fallback's six leave the bubble | Teku read the welcome's tinted chips easily and the outline ones poorly on the phone |

"Seven questions" in Decision 70 are the five welcome chips, the drawn follow-up "How do I reduce this?" and the typed
investment question [reported, Gate 116 Phase A §11]. **The next free Teku decision is 91** (Flow 12 used 77–90).

### 5.3 The rulings (review thread; each overturnable)

There are no `R114` or `R115` MVP rulings: Gate 114's choices went to Teku as forks (§5.2), and `R115` numbers are the
DS gate's (§5.4).

**R113-1 … R113-4** (Gate 113's commit message; entered in the register at Gate 116): G90's 2 px on return accepted and
owed to the DS round; the `merchant` baselines as minted; focus on open accepted; the empty bands accepted.

**From the Gate 116 prompt:** R116-1 gate numbers (114 the investigation, DS 115 the parts, 116 the build; the retrofit
series' provisional 114–116 void); R116-2 the thread is `role="log"`, chips are buttons, a chip's text becomes the sent
bubble (its focus clause superseded by R117-1); R116-3 "Decision 4A" verified as Gate 85's Decision 4; R116-4 the button
on four routes, the sheet a history entry, focus back on close over 400 ms; R116-5 "at this rate"; R116-6 the +100 /
+250 / +500 chips, labelled as arithmetic; R116-8 each budget names its dates.

**Proposed by Gate 116 Phase A, accepted 28 Nov:** R116-7 an undrawn destination closes first, then "Coming soon.";
R116-9 the welcome only on an empty thread, follow-ups on the latest turn only; R116-10 the same-route remount; R116-11
the Academy tab handover; R116-12 32 px between turns; R116-13 the donut box 96, not a literal 100.

**From the Phase A2 prompt, 28 Nov:** R116-14 percent precision; R116-15 spending colours inverted **if the DS can
express it — it cannot, so the drawn colours ship**; R116-16 a placeholder that fits at 375 ("Ask about spending, or
search", 241.92 px in a 267 px box; Decision 71's words measured 281.66 px); R116-17 a walk state scrolled to the
refusal's end; R116-18 "Open Budgets" carries `href="/finance"` with the click handled in-app.

**On Phase A2's forks, 28 Nov:** R116-19 the drawn trend colours stay and **G97 is opened**; R116-20 a change that rounds
to 0% prints "0% less" (unreachable on the seed; "less than 1%" owed to the UI round); R116-21 modified clicks on "Open
Budgets" accepted. And a correction: R116-18's premise that the link was not in the tab order was wrong (the DS `Link`
defaults `href="#"`).

**Gate 117:** R117-1 a tapped chip opens no keyboard (§3.5); R117-2 an assistive-technology activation behaves like a
keyboard one, accepted, a TalkBack check optional in the walk; R117-3 older fallback turns keep their chips, a tapped chip
focuses the thread, tapping a bubble may too; R117-4 "View my transactions" stays in "Suggested questions"; R117-5 **G99
opened**; R117-6 the visual-only pre-mint accepted; R117-7 **G98 opened**; R117-8 next free gap G100 (later corrected,
§12).

**Kept as Phase A built them** (the review thread's rulings on Gate 116 Phase A's forks, 28 Nov): year-less ranges; the
empty reopen after a reload; follow-ups on the latest turn only; "View my transactions" adds no bubble; the seed stays
("No category went up between those dates:" is the true reading); one search row per merchant; 32 px between turns; and
the DS-owned donut size, legend dots and legend colours as findings, not overrides.

### 5.4 DS rulings behind the flow (DS Gate 115; review thread, 26–27 Nov 2026; overturnable)

R115-T1 mapped tokens for the drawn raw tints, light and dark; R115-T2 additive only; R115-T3 the gate numbers; R115-1
token names added by hand; R115-2 dark tints are the 800 steps, proposed; R115-3 a new `surface.neutral` family; R115-4
the `ai` title ships as drawn and fails AA (G96); R115-5 the on-colour focus ring; R115-6 `PromptChip` has no hover or
pressed state; R115-7 its props and defaults (tinted, blue, hug); R115-8 bubble widths (sent up to 75%, received the
thread less 20 px); R115-9 an 8 px child gap; R115-10 the 8 px mark-to-title gap in the `ai` tone only; R115-11 `Sheet`'s
`headerTone` and `headerTitleLeading`; R115-12 `PromptChip` renders 30 / 26 tall against Figma's 28. [disk, the v2.18.0
commit message]

---

## 6. Standards established

1. **A sheet can be a history entry over any route.** Push the same path with a flag, close with `navigate(-1)`, replace
   the entry for a destination, and remount a same-route destination by a visit key (R116-10).
2. **A screen that keeps its tab in component state reports it** (`useScreenTab`), so anything that pushes over it can
   write the tab underneath, and a written tab is kept in step with the tab in force.
3. **"Opened directly" is the history index, not `location.key`.** A replaced entry gets a new key.
4. **An assistant that is not an AI says so on its first screen**, and no label claims otherwise.
5. **Copy that must never instruct is tested twice:** every string in the data and the sheet's source, and every rendered
   answer, including branches the seed cannot reach (create the state, then ask).
6. **A question about "this month" anchors on the newest data, compares equal day counts and names the dates.**
7. **Percentages print at the drawing's precision**, half away from zero; the derivations stay unrounded and are
   Node-tested.
8. **A pointer activation must not open the phone keyboard.** Focus goes to a named non-field region after a tap, to the
   field after a keyboard activation (the click's `detail`). A test proves no text field takes focus at any moment, with a
   `focusin` watcher, not only at the end.
9. **A test whose setup already leaves the asserted state true proves nothing** (Gate 117's M7; Phase B2's K2 / K3 /
   D14): start the case from the state that would differ.

---

## 7. Figma-to-code lineage

Section `1266:14407` "Monarch Assistant", read through the remote connector (`figma-local` refused) [reported, Gate 114
§2 and Gate 116 Phase A]. The six frames are alternative conversations from one entry state, not a sequence.

| frame | what it is | built as | walk states |
|---|---|---|---|
| `1266:14408` | entry: Home with the button | the shell's FAB, now an action | (every `/` state) |
| `1266:14409` | the welcome | `StewardSheet` empty thread | `/ [overlay:steward]` |
| `1266:14410` | "Am I spending more than last month?" answered | the spending answer, plus the undrawn reduce and week answers | `steward-spending`, `-reduce`, `-week` |
| `1266:14412` | typed investment question: refusal and allocation | the refusal, the donut (`DonutChart`), the legend, two idea rows | `steward-refusal`, `-refusal-end` |
| `1266:14411` | typed "Bi": grouped search results | `searchAll` | `steward-search` |
| `1266:14413` | `chips_prompt` and the `chat` set | DS `PromptChip` and `ChatBubble` (v2.18.0) | — |
| undrawn | budgets, goals, the +RM amounts, the fallback | the same parts | `steward-budgets`, `-goals`, `-extra`, `-fallback` |

Eleven overlay states on `/` (`STEWARD_STATES`, `e2e/harness.ts:3836` [disk]), each at 375 and 430 in light and dark:
**44 baselines added** at Gate 116, and the four `steward-*` of the old route deleted. Gate 117 changed **28** of them:
`index-steward-{spending,reduce,week,budgets,goals,extra,fallback}` (the chips tinted, the composer no longer focused
after a tap); the welcome, both refusal states and search are byte-identical [disk, `git diff-tree`; reported, Gate 117
Phase A §4].

---

## 8. Deviations from Figma

| Figma | shipped | who |
|---|---|---|
| title left-aligned in the gradient header | centred, the mark before it | Decision 74 = AB |
| "Ask me anything" and a mic | "Ask about spending, or search"; no mic | Decision 71 = S; the words R116-16 |
| drawn typos ("i", "Aacademy", "How do i reduce this ?", "View my transactions.") | fixed | Decision 75 = AC |
| "You spent 12% more" and three invented increases | computed: "27% less" on the seed; "No category went up between those dates:" | Decision 70 = P |
| allocation RM 449,958.84, legend "33.3% • RM 150,000" | RM 481,038.84, the real eight slices, one decimal | Decision 70, R116-14 |
| five "Exploration ideas" (ETFs, emergency savings, dollar-cost averaging, an adviser link, Academy) | two rows about the user's own money and a plain adviser sentence | Decisions 72 = U, 73 = X |
| search: "Big Pharmacy", BNB, Bilibili, Biogen | only what the data holds: Aeon Big, Bio Lab Laboratories, Bitcoin | Decision 70 |
| follow-up chips outline, primary blue (`1266:14410`) | tinted blue, below the reply, one named group | Decision 76 = B |
| the donut 100 | 96 (`--brand-scale-1500`) | R116-13 |
| legend dots 12, percentages in the series colour | `IconObject xs` 16; text colour (series colours fail contrast for several hues) | DS-owned; findings, not overrides |
| a spending rise in success green | as drawn (green up, red down) | R116-15 / R116-19; G97 |
| no disclosure | one line under the welcome subtitle | Decision 69 = N |
| a full screen at `/steward` (in code, not in Figma) | removed; the sheet as drawn | Decision 67 = J |

---

## 9. Deferred and open items

### 9.1 Gaps opened or closed in Gates 114–117 (register §2bd, §2be)

| gap | what | owner | state |
|---|---|---|---|
| **G67** | the recipient picker's header Back left the app when the picker was the first entry and had been replaced (a deep-linked Select Token among the paths) | was the UI integration round | **CLOSED at Gate 116**, on the instruction "Fix it here": `TransferScreen.tsx` reads the history index; `transfer.spec.ts` B13–B15 |
| **G91** | `OverlayHeader` / `Sheet` had no `ai` tone | DS | **opened and CLOSED** by v2.18.0 |
| **G92** | no prompt chip | DS | **opened and CLOSED** by v2.18.0 (`PromptChip`) |
| **G93** | no chat bubble | DS | **opened and CLOSED** by v2.18.0 (`ChatBubble`) |
| G94 | — | — | **never assigned** (reserved for a mic or row glyphs that Decisions 71 and 72 removed); do not reuse |
| **G95** | dark `--mapped-border-default` equals the dark elevation surface (1.00:1): the idea and help rows' border and the chips' edge vanish in dark | DS round | open |
| **G96** | the `ai` header title under AA: 4.00:1 at 375, 4.11:1 at 430 | DS round, with Teku's Figma colours | open |
| **G97** | the DS `TrendIndicator` (and `ListItem` trend) has no inverted, spending sense, so more spending cannot read as unfavourable | DS round | open (R116-19) |
| **G98** | a focused DS `Field` with auto height grows 2 px (`Field.css:116-123`), so the sheet moves 2 px with the composer's focus | DS round | open (R117-7) |
| **G99** | the tinted `PromptChip`'s edge is under 3:1 against the sheet (1.26 light, 1.00 dark); its text passes at 9.76 / 9.14 | DS round | open (R117-5) |

**Next free gap: G111** (Flow 12 opened G100–G110 after this flow).

### 9.2 Recorded, no number

- **G62 recurs** in the search tiles: `TransactionMark` passes one size to `Logo` and to `Avatar` (open since Gate 95).
- **The budgets' 2025 periods.** The seed budgets run 30 Aug – 20 Sept 2025, so the budgets answer names a past period;
  R116-8 makes it say so. Owed to a seed re-dating.
- **"0% less".** A change that rounds to nothing prints "0% less" or "0% more"; unreachable on the seed. "Less than 1%"
  wording is owed to the UI integration round (R116-20).
- **Tab after a tapped chip.** The thread has `tabIndex={-1}`, so the next Tab goes to the first chip of the **oldest**
  turn and scrolls the conversation to the top (scrollTop 837 -> 0 at 375) [reported, Gate 117 Phase B §5]. A consequence
  of R117-3's accepted thread focus, written down nowhere before this record.
- **The app has no catch-all route,** so an old `/steward` bookmark renders a blank page.
- **A stale comment:** `src/flows/finance/FinanceScreen.tsx:148` [disk] still lists `/transfer` and `/steward` as
  `ComingSoon` routes (stale for `/transfer` since Gate 92, for `/steward` since Gate 116). Not touched (documents-only
  gates).
- **Other app `Link`s keep `href="#"`** (the DS default); the hygiene round's (R116-18's correction).
- **The DS's own records:** its `CLAUDE.md` says the `ai` focus ring is "worst 3.15:1" and the close glyph 3.22; the
  worst figures are 3.14 and 3.21 (register §2bd corrects the wording; the DS file is the DS round's). Its `CHANGELOG.md`
  v2.18.0 says 166 static-markup paths were pinned; its commit message says 204 (Phase A pinned 166, Phase B 204
  [reported]).
- **With a real clock, a purchase made today moves the anchor,** and the spending answer then compares this month's days
  with last month's (as designed by Decision 65) [reported, Gate 116 Phase B §7].
- **`npm audit`** reported 3 high advisories at Gate 116 (5 by Gate 120); the hygiene round's.

### 9.3 Owed by Teku — the Figma updates (not code)

- **The three dark tints** (`--mapped-surface-primary-tint`, `-success-tint`, `-neutral-tint`): the DS ships the 800
  steps as a proposal; Teku rebinds them in Figma (R115-2).
- **The header title centred** (Decision 74), **the typos** (Decision 75), **the tinted follow-up chips** (Decision 76),
  **the placeholder** and the removed mic (Decision 71, R116-16), and the disclosure line (Decision 69).
- **G96's colours**, for the DS round.

---

## 10. Open decisions — Teku's

None is open for Flow 3. Everything the flow needed was decided or delegated (§5.2). The DS-round gaps (§9.1) carry no
decision yet. **The next free Teku decision is 91.**

---

## 11. Verification and the walks

### 11.1 DS Gate 115 [reported, `gate115-ds-phaseA` to `gate115-ds-phaseB2`]

Phase A built the three parts and the tints in a census: 0 of 1,039 suite renders and 0 of 166 static paths moved; the
MVP at `mvp-gate113` matched all 592 baselines against the new build. **Phase B stopped** on one survivor, **X01**: the
`ai` centring guard was a list of banned properties, so `padding-left` passed with the suite green. The fix rewrote one
test (an exact list of every `ai` rule, its at-rule and its properties). **Phase B2:** the fixed file three times (110
tests), one full run **1,731 passed / 92 files**; **39 mutations proved, 0 survivors**, the negative control gave no
proof and the syntax error was refused; the MVP type-checked against the staged package. Tagged `v2.18.0`, 27 Nov.

### 11.2 Gate 116 Phase A and A2 [reported, `gate116-phaseA`, `gate116-phaseA2`]

The re-pin alone: **1903 passed / 0 failed**, 592 baselines unchanged. Phase A's pre-mint failed exactly the 40 predicted
new baselines; opening the minted PNGs found three defects (money and dates breaking across lines; two `open_in_new`
glyphs on "Open Budgets", the omitted-prop trap; budget rows breaking their dates at 375), fixed before the second mint.
Full run 2002 / 0; 15 mutations proved. Phase A2 applied R116-14 … R116-18: pre-mint exactly 44 failures (4 new, 40
changed), full run **2014 / 0**, **24 of 24 mutations proved**.

### 11.3 Gate 116 Phase B, the fix, and Phase B2

- **Phase B** [reported, `gate116-phaseB\REPORT.md`]: three full runs **2014 / 0** each; 43 mutations, 39 proved and
  **4 survived** (M2 the investment phrase read first; M19 an instruction in an answer the seed cannot reach; M26 the
  screen redrawn on every history entry; M33 answers not seeing writes). **And a live defect: Back after a Steward
  destination showed the screen's default tab** (Plans -> Overview, Crypto -> Accounts, Wealth Wisdom -> App Guide).
  **Verdict STOP.**
- **The fix (29 Nov)** [reported, `CLAUDE.md` "Gate 116 fix before the commit"; **no `REPORT.md` is on disk** for it,
  only `gate116-fix\PREDICTION.md` and the logs]: §3.2's `useScreenTab`; a written tab kept in step (on "Fix it now");
  the Academy's and the picker's header Back on the history index (G67, on "Fix it here"); `steward.spec.ts` 31 -> 45,
  `transfer.spec.ts` +3. 35 mutations proved over 48 runs, two equivalent mutants recorded; the picker's 4 over 8 runs.
  One full run 2031 / 0.
- **Phase B2** [reported, `gate116-phaseB2\REPORT.md`]: first verdict STOP again — three of the fix's own behaviours
  (K2 "reduce" giving way to "increase", K3 the typed "last month" phrase, D14 the five-per-group search limit) were
  caught by no test. On "Add tests first", **13 assertion lines were added to `steward.spec.ts`** (no test added). Three
  full runs **2031 passed / 0 failed** each, 0 `writing actual`, digest unchanged; **79 distinct mutations, all caught**
  (76 at once, K2b / K3b / D14b after the added checks), controls behaved; live check **425 of 425**, 0 console errors,
  0 requests off the server. **Verdict PASS.** Committed 30 Nov 19:48 as `mvp-gate116`.

### 11.4 Gate 117 [reported, `gate117-phaseA`, `gate117-build`, `gate117-phaseB`]

- **Phase A:** prediction exact (28 changed, 0 added, 0 deleted). One survivor in its first round, **M7** (chip
  activations never read): B29's follow-up case typed its opening question, which already asked for the composer.
  Fixed test-only; M1–M23 then proved over 37 runs; full run 2050 / 0.
- **Build:** the diff applied byte for byte (36 paths); `steward.spec.ts` 64 passed.
- **Phase B:** three full runs **2050 passed / 0 failed** each, 0 `writing actual`, digest `e83a9486…b278bc` unchanged;
  **36 mutations proved**; one survivor (P2) shown equivalent by a probe; the syntax-error control refused, a
  comment-only control passed; live check **980 checks, 0 failures** (touch on, 375 and 430, light and dark), and the 28
  changed captures re-taken from a live page matched the committed baselines byte for byte. **No finding.** Committed
  2 Dec 11:39 as `mvp-gate117`.

### 11.5 The walks

- **30 Nov 2026, Teku's Android phone, the Gate 116 deploy:** two findings — a tapped chip opened the keyboard over the
  answer, and the outline follow-up chips were hard to read — which became Gate 117 [reported, register §2be].
- **2 Dec 2026, Teku's Android phone, the Gate 117 deploy** (`gate117-phaseB\WALK.md`, 25 steps): **"All tests good"**
  [reported, Teku's words in the review thread's 2 Dec handoff; not terminal output]. The optional TalkBack step's result
  was not reported.

**NOT verified:**

- **Gate 117's optional TalkBack step** (R117-2): its result was not reported, so how a screen reader's activation
  behaves is inferred from a script's `element.click()` (`detail 0`), not measured.
- **WebKit / iOS: never tested** for this flow. The keyboard behaviour on iOS Safari, where a tapped button does not take
  focus, is unknown.
- An on-screen keyboard was never seen by any harness: headless Chromium has none. Only the phone walk shows it.

---

## 12. Corrections to the record

All insert-only except the outline itself, which Gate 122 finished in place. **Every correction to the outline's text:**

- **The title and preamble** said "(OUTLINE)" and that "the record itself is written at the Flow 3 completion gate".
  That gate is Gate 122; the preamble now says what was filled.
- **Its preamble said "Every figure below that is not marked `[to fill]` was measured in the Gate 116 census".** Each
  figure was re-derived at Gate 122 and now carries its own label.
- **"Would be G97 (DS round)"** (outline §6). G97 is open (R116-19). The register §2bd and `CLAUDE.md` carry the same
  older wording above their R116-19 lines; both say so in place.
- **"proposed as G98"** (the Gate 117 addendum). G98 was opened by R117-7, G99 by R117-5.
- **The outline's §5 listed rulings up to R116-18.** It omitted R116-19 … R116-21 and R117-1 … R117-8 (§5.3).
- **Outline §8 listed G95 and G96 only.** It omitted G67 closed and G97, G98 and G99 open (§9.1).
- **Outline §4 gave "−26.65%" and "87.47%".** True as derived; the screen prints "27% less" and "87%" (R116-14).
- **Outline §7's "follow-up" chips were Figma's outline;** Decision 76 made them tinted (§8).
- **The Gate 117 addendum** was folded into the body at Gate 122: R117-1 into §3.5 and §5.3; Decision 76 into §2.4, §5.2
  and §8; its figures into §1; its open items into §9.1.
- **The outline's §9 gate list** had no Gate 117 row and an unfilled Gate 116 commit (§14.3).

**Elsewhere, recorded here and not edited:**

- **Gate 116 Phase B2's 13 assertion lines** (K2, K3, D14) are recorded in the Gate 116 commit message but in neither
  `CLAUDE.md` nor the register [reported, B2 §0].
- **The Gate 116 fix left no `REPORT.md`** in `gate116-fix\`; `CLAUDE.md`'s "Gate 116 fix before the commit" is its record.
- **Register §2bd's heading is dated 2026-11-27** (Phase A's start); the commit is dated 30 Nov.
- **R117-8 said "next free gap G100";** DS Gate 119 then opened G100–G106 (corrected at Gate 120; next free G111).

---

## 13. Process lessons

1. **A guard written as a list of banned things lets the next unbanned thing through** (DS Gate 115's X01). Pin the
   exact set instead.
2. **A survivor that cannot fail on the seed needs the state built** (M19: create a goal, then ask).
3. **A cache of "what the user is looking at" must be refreshed from the live data** (M33) and **a remount key must change
   only when asked** (M26); both were found by mutation, not by any screenshot.
4. **The tab under an overlay is part of Back.** A test that starts on the default tab cannot catch losing it (B9 before
   the fix).
5. **A test whose setup already satisfies the assertion proves nothing** (Gate 117's M7; Phase B2's K2, K3, D14).
6. **Opening the minted PNGs finds what assertions do not** (Gate 116 Phase A's three defects; the line-breaking figure).
7. **The keyboard on a phone is invisible to the harness.** Focus rules for touch need a device walk.

---

## 14. What Flow 3 hands on, flow status, and the gate list

### 14.1 Hands on

- **A new question for the Steward** is a row in `src/data/steward.ts`, a pure derivation in `derive.ts` with a Node test,
  and an answer in `answers.ts`; its copy is scanned by N10 and B12 automatically.
- **Any overlay that pushes over a tabbed screen** writes the tab through the screen's `useScreenTab` report (§3.2).
- **Any new tabbed screen** reports its tab with `useScreenTab`, or Back over it loses the tab.
- **The DS round owns** G95–G99 and G96's colours; **the UI round owns** the "0% less" wording and G62's recurrence.
- **Persistence:** nothing of Flow 3 is stored; `seedFingerprint` and the schema are unchanged.

### 14.2 Flow status

**Every flow, 1 to 12, is built** [disk, `CLAUDE.md`]. Records:

| flow | record |
|---|---|
| 1 Homepage, 7 Finance overview and holdings, 8 Transactions | **none, by ruling** — built before the record convention began (the first record, `FLOW-9-COMPLETION.md`, was written at Gate 65); their history is in `CLAUDE.md`, and the review thread has ruled their records optional, for the hygiene round |
| 2, 4, 5, 6, 9, 10, 11, 12 | `FLOW-N-COMPLETION.md`, finished |
| 3 Monarch Steward | this file, finished at Gate 122 |

### 14.3 The gate list

In opening order. Numbers follow when a gate **opened**.

| gate | repo | what | commit / tag | date | tests at close |
|---|---|---|---|---|---|
| **114** | MVP | Flow 3 investigation, Phase A only; forks F1–F14; Decisions 64–75 taken against it; **no commit, no tag** | — | 2026-11-26 | 1903 in 56 |
| **115 DS** | DS | `OverlayHeader` `ai` tone and `Sheet` pass-through, `PromptChip`, `ChatBubble`, three mapped tints (G91–G93); 28 paths, 12 added and 16 modified [disk]. Phase B stopped on X01, fixed test-only; B2 passed | `v2.18.0` `21d60136e2f0c75bb7c2567bbce696ac02bf0321` (tag object `725c81f6bf76a82cb90119ade75b1f914e2aabbb`) [disk] | commit 2026-11-27 18:08 +0800; tag 18:11 | 1,731 / 92 (DS) [reported] |
| **116** (Phase A, A2, build, Phase B, fix, B2) | MVP | Flow 3, the Steward; re-pin v2.18.0; `/steward` removed; G67 closed; R116-1 … R116-21 | `mvp-gate116` `0c977b819b9e3d0e7161c2f2ae3c2330f8974a4d` (tag object `a80a231262e292b5fb37225906c2c232fad5f388`) [disk] | A 27–28 Nov; A2 and build 28 Nov; Phase B 28 Nov; fix 29 Nov; B2 29–30 Nov; commit 2026-11-30 19:48 +0800; tag 19:49 | **2031 in 57** / 632 |
| **117** (Phase A, build, Phase B) | MVP | Steward polish from the phone walk: R117-1, Decision 76, R117-2 … R117-8; G98, G99 opened | `mvp-gate117` `208c0fa01d703645982bbc90c78571069428d778` (tag object `642c1cef59bd0f58a07f50e50b3403aaf701aa5c`) [disk] | A and build 1 Dec; Phase B 2 Dec; commit 2026-12-02 11:39 +0800; tag 11:41 | **2050 in 57** / 632 |
| 122 | MVP | this record | `mvp-gate122` (Teku tags) | 2026-12-08 | 2173 in 58 / 680 (unchanged since Gate 120) |

The last gate before Flow 3 is `mvp-gate113` (`8fd5cab4640b4f793d33bbd077d6470c11db1ecf`, tag object
`322c9c20240d2dee60357e2cb969f7a11a24d1b4`) [disk]. Gates 118–121 are Flow 12 (`FLOW-12-COMPLETION.md`).

---

## 15. Premises of the Gate 122 brief that disk qualified

1. **Every Step 0 premise held:** a clean tree on `main`; `HEAD` = `origin/main` = `mvp-gate121^{}` =
   `0d687085e48c82b77c12f75477cc91b4ca92764a`; `mvp-gate121` annotated and on the remote; 105 tags; the noreply user
   email.
2. **"Count its `to fill` markers (expected 5)."** `grep -c` returns 5, but one is the word inside the outline's own
   preamble; four were markers (outline §4, §7, §8, §9).
3. **"2050 / 57 at `mvp-gate117`"** held [disk, `--list` on a `git archive` copy of the tag].
4. **"The R114–R117 rulings."** There are no R114 or R115 MVP rulings; R115 numbers are the DS gate's (§5.3, §5.4).
5. **"The Phase B and B2 runs."** Gate 116 has a Phase B and a Phase B2; Gate 117 has a Phase B only. The Gate 116 fix
   has no `REPORT.md` (§11.3).
6. **"The walks as reported."** The 30 Nov walk's findings are on disk (register §2be). The Gate 117 walk's result, "All
   tests good" (2 Dec), is not on disk; it comes from the review thread's 2 Dec handoff and is labelled [reported] (§11.5).

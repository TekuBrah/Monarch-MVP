# Flow 12 — completion record

**Flow 12 is Onboarding: a clearly labelled demo sign-up that a tester meets once, on first launch.** A welcome screen,
then eight screens after it — country, an IC scan using a sample card, a sample photo of that card, the details read
off it, contact details, a demo verification code, a fixed password, and the theme — counted by the step bar as six
steps. Nothing typed is stored and nothing is sent. (Figma Section `1266:14345` "Onboarding", ten frames, file
`v9MI8jxTaXiJA234Hkanlf`.) It was built in one MVP gate, `mvp-gate120`, after an MVP investigation (Gate 118) and one DS
release, **v2.19.0** (DS Gate 119). **There is no MVP Gate 118 or 119 commit: 118 was investigation only and 119 is the
DS gate.** The last build gate is `mvp-gate120` at `58b0d0e5740e1ad73805510ab016075b62e4ef54`. This file records where
the flow stands at that commit. Gate 121 (this document) changed no code; it corrected four record slips (§13).

Every figure below carries one of three labels. **[disk]** — derived at Gate 121 from the repository (`git`, the source,
the committed baselines, `npx playwright test --list`) or read from a file named in the same sentence. **[verified]** —
Teku's own terminal, screenshot or walk, as the Gate 121 brief states it. **[reported]** — a session or hand-over said
so and it could not be re-derived without running the suite, a build, a browser or Figma. §16 lists every premise of the
Gate 121 brief that disk qualified.

The per-gate detail lives in `CLAUDE.md` (the Gate 120 section) and in the gap register §2bf. The DS side lives in the
DS repo's `CLAUDE.md` (Gate 119) and `CHANGELOG.md` (v2.19.0). The hand-over reports are in
`D:\Claude\_handoffs\gate118-phaseA\` to `gate120-phaseB2\`. This file is the summary to read first.

**Rule for this file:** it holds no text, figure or hash taken from a receipt photograph. Every name, number and value
below comes from the seeded fixtures (`src/data/*.ts`), the demo persona (`src/data/profile.ts`) or the drawn frames,
and is fictional.

**Where a ruling is attributed, the attribution is the source's own.** Rulings numbered `R12x-n` / `R119-n` are the
review thread's (overturnable by Teku); decisions numbered without an `R` are Teku's, delegated where the source says so.

---

## Contents

1. [State at a glance](#1-state-at-a-glance)
2. [What Flow 12 is — scope and screens](#2-what-flow-12-is--scope-and-screens)
3. [How it works — the guard, history, the flag, the theme](#3-how-it-works--the-guard-history-the-flag-the-theme)
4. [The data — the persona and the fixed values](#4-the-data--the-persona-and-the-fixed-values)
5. [The honesty rules, and where each is enforced](#5-the-honesty-rules-and-where-each-is-enforced)
6. [The decisions and rulings](#6-the-decisions-and-rulings)
7. [Standards established](#7-standards-established)
8. [Figma-to-code lineage](#8-figma-to-code-lineage)
9. [Deviations from Figma](#9-deviations-from-figma)
10. [Deferred and open items](#10-deferred-and-open-items)
11. [Open decisions — Teku's](#11-open-decisions--tekus)
12. [Verification and the walk](#12-verification-and-the-walk)
13. [Corrections to the record](#13-corrections-to-the-record)
14. [Process lessons](#14-process-lessons)
15. [What Flow 12 hands on, flow status, and the gate list](#15-what-flow-12-hands-on-flow-status-and-the-gate-list)
16. [Premises of the Gate 121 brief that disk qualified](#16-premises-of-the-gate-121-brief-that-disk-qualified)

---

## 1. State at a glance

| | at `mvp-gate117` (Flow 12 start) | at `mvp-gate120` |
|---|---|---|
| tests | 2050 in 57 files [reported, Gate 118 premise 0.2] | **2173 in 58 files** [disk, `--list`, Gate 121] |
| of which `onboarding.spec.ts` / `settings.spec.ts` | — / 20 | **27 / 20** [disk, `--list`] |
| visual baselines | 632 | **680** [disk, 680 PNGs on disk and 680 tracked] |
| walk states (\|WALK\|) | 158 | **170** = 680 / 4 [disk]; 38 routes + 9 tabs + 111 overlays + 12 stores [reported, the section-header sweep in Gate 120 Phase B and B2] |
| DS pin | v2.18.0 (`21d60136…`) | **v2.19.0** (`dd9802aee5a607519e7ad5a5f130b00da46ef26a`, `package.json:28`) [disk] |
| stored schema | v6 | **v6, unchanged** (`SCHEMA_VERSION = 6`, `src/persistence/schema.ts:79`) [disk] |
| `lint:tokens` | 146 files, 5 exemptions | **154 files, 5 exemptions** [reported, Gate 120 Phase B2 §3] |
| git tags | 103 | **104** (`mvp-gate120`) [disk] |
| DS tests / files | — | **1,964 / 96** at v2.19.0 [reported, DS Gate 119 Phase B2 §3] |

Baseline digest at `mvp-gate120`, standing command, re-derived at Gate 121 [disk]:
`d0edb53860dc7501b77b55147712d2ad34c77fcad38ee42cf001fc498b2ebc74` (680 files; every one tracked).

**Flow 12's own footprint** (`mvp-gate117` to `mvp-gate120`, `git diff-tree --no-renames` [disk]): **93 paths, 59 added
and 34 modified, 0 deleted**; 60 of them PNGs (48 added, 12 modified). 123 tests added (2050 → 2169 at the build →
2173 after the fix's four tests). One new spec file (`e2e/onboarding.spec.ts`, 27 tests). The DS re-pin alone moved 0 of
632 baselines [reported, Gate 120 Phase A].

**The thing to know first.** Flow 12 stores two `localStorage` keys and nothing else: `monarch-mvp:onboarded` (`'1'`
once the welcome is done, `src/onboarding/onboardingFlag.ts:29`) and `monarch-mvp:theme` (the theme choice,
`src/theme/themePreference.ts:39`; it existed before this flow). There is no schema change, no stored field and no
seed-fingerprint change, so **no tester's data was reset**. Every existing tester saw the welcome once on the first
deploy, because nobody had the flag yet (Decision 79 = G).

---

## 2. What Flow 12 is — scope and screens

### 2.1 Scope

**Built:** the welcome, the eight screens after it, a first-run guard, Skip and Log In, a three-way theme (Light, Dark,
System) on the last step and in Settings, Settings' "Show the welcome again", and one demo persona read by every screen
that names the user. **Not built, and why:**

- **No permissions screen** (`_10`) and no text-size or voice cards (`_09`) — Decisions 85 = U and 84 = S.
- **No live camera.** The camera step is a still sample photo of a fictional card stamped SAMPLE (Decision 87 = Y).
- **No real verification of anything.** No OTP is sent, no identity is checked, no bank is linked (Decision 77 = B).
- **No catch-all route.** An unknown URL renders nothing and never reaches the guard [reported, Gate 120 Phase B §9];
  out of scope.

### 2.2 Screens

One route, `/welcome` (`WELCOME_PATH`, `src/onboarding/onboardingSteps.ts:16`), and nine screens in `STEPS` order
[disk, `onboardingSteps.ts:18-28`]:

| # | step id | Figma | what the user sees | step bar |
|---|---|---|---|---|
| — | `welcome` | `_01` `1266:14346` | Teku's logo (mark and wordmark), "Your Wealth, Your Reign", the tagline, **Sign Up**, **Log In**, "This is a demo app. There are no real accounts." on a brand-blue gradient | none |
| 1 | `country` | `_02` `1266:14347` | "Country of Residence"; a `Select` showing Malaysia, which opens a one-option picker view | 1 of 6 |
| 2 | `scan` | `_03` `1266:14354` | "Scan Your IC"; the SAMPLE card (`public/media/illustrations/sample-id-card.svg`); four tips | 2 of 6 |
| 2 | `sample` | `_04` `1266:14355` | "Sample Photo of an IC" on a dark surface, in a corner-bracket frame; "This is a sample card. Your camera is not used."; a shutter that advances | 2 of 6 |
| 2 | `details` | `_05` `1266:14348` | Name and Address editable; **IC Number, Gender and Date of Birth read-only** (`Field isReadOnly`) | 2 of 6 |
| 3 | `contact` | `_06` `1266:14350` | phone (with a flag) and email, each with an honest helper ("No code is sent to this number.", "Not used in the demo.") | 3 of 6 |
| 4 | `code` | `_07` `1266:14351` | "Verify Your Phone"; DS `CodeInput`; "Demo code: **482913**" | 4 of 6 |
| 5 | `password` | `_08` `1266:14352` | "Create a Password"; two read-only fields, each with a "Show password" reveal (`trailingAction`, `aria-pressed`); revealed value `monarch-demo` | 5 of 6 |
| 6 | `appearance` | `_09` `1266:14353` | "Choose How Monarch Looks"; three tiles, Light, Dark, **System** (the default); **Finish Setup** | 6 of 6 |

The step bar counts six (`TOTAL_STEPS = 6`, `onboardingSteps.ts:48`); scan, sample and details share segment 2
(`STEP_PROGRESS`). Every screen after the welcome carries the status bar, `HeaderDefault` with the step bar and **Skip**
(Decision 81 = L), the line "Demo: nothing you enter here is saved or sent.", and its button pinned to the bottom.

**Settings** gains **Theme** (the same three tiles, `src/components/ThemeChoice.tsx`) in place of the dark-mode switch,
and a "Welcome" card with **Show the welcome again** (Decision 80 = K).

---

## 3. How it works — the guard, history, the flag, the theme

### 3.1 The first-run guard (R120-2)

`AppShell` renders `<Navigate to="/welcome" replace />` on a device without the flag. The shell renders only after
`hydrate()` resolves, so the guard always runs after the stored data is read; a deep link to any route lands on the
welcome. Under React's StrictMode the development server runs `<Navigate>`'s effect twice, which is two replaces and no
extra history entry [reported, register §2bf].

### 3.2 History — one entry per step (R120-3)

Each step is its own history entry on `/welcome` (`WelcomeState` in location state); Back reads `history.state.idx`.
Device Back from the first-run welcome leaves the app. **Finish Setup, Skip and Log In** mark the device done, go back to
the welcome's own entry and **replace** it with `/` (the Gate 101 `next()` shape), so Back from Home never re-enters
onboarding. The step's heading takes focus when the step changes (R120-5).

### 3.3 The replay (R120-1 as amended, 5 Dec 2026)

"Show the welcome again" **pushes** `/welcome` over Settings and **leaves the flag set**. Back from the replayed welcome
returns to Settings on the first press; Back from a replayed step goes to the previous step, then the welcome, then
Settings. Finish, Skip and Log In from a replay land on Home, and Back from that Home returns to Settings. A reload
during a replay stays on `/welcome` [reported, Gate 120 Phase B2 §5 live check]. Nothing in the app clears the flag
(`onboardingFlag.ts` header).

### 3.4 The flag (R120-1)

`monarch-mvp:onboarded = '1'` in `localStorage`. Reset data leaves it (`persistence/store.ts` never touches
`localStorage`). A write that storage refuses is remembered for the session, so Home stays; a reload is a new launch and
shows the welcome again (once per launch, pinned by B16). A read that throws falls back to the value the session wrote.

### 3.5 The theme (Decision 83 = P, R120-7)

`resolveTheme(preference, systemIsDark)` in `src/theme/themePreference.ts`. With no stored choice the preference is
**System**, which follows the operating system live (a `matchMedia` listener in `ThemeProvider`). The pre-paint script in
`index.html` restates the same resolution, so a dark device paints dark before React mounts. This **overturns Gate 87's
Decision 6 = A** ("no System").

### 3.6 The draft (R120-4)

The form values are `useState` inside `OnboardingScreen`, seeded from `PROFILE`, and discarded when the screen unmounts.
Nothing typed reaches storage; a replay starts from the persona again (B17).

---

## 4. The data — the persona and the fixed values

### 4.1 `src/data/profile.ts` — one `PROFILE` (R120-6, Decision 86 = W)

Read by Home, Finance, the Academy and onboarding; until Gate 120 the first name was three literals (R109-4, pulled
forward). Data only, outside `seedFingerprint`. [disk]

| field | value | why it cannot be a real person's |
|---|---|---|
| `fullName` | Margaret Consuella | the name Figma `_05` draws |
| `idNumber` | **`880530-19-5124`** | see below |
| `dateOfBirth` | 1988-05-30 | consistent with the IC's first six digits (Figma drew 30/05/2026, a future date) |
| `gender` | Female | the even last digit is the female convention [reported in the file's own header, not from a primary source] |
| `phone` | `+60 19-872 8300` | Figma's number; no fiction range could be cited, so the code step masks it (`+60 19-••• 8300`) |
| `email` | `margaret.consuella@example.com` | `example.com` is reserved for documentation by RFC 2606 |
| `address` | Lake View Park, Block 3, Damansara | Figma's; no street number or unit |

**The IC number.** A Malaysian IC is `YYMMDD-PB-###G`: date of birth, a two-digit place-of-birth code, then a serial
whose last digit marks gender. In `880530-19-5124` the place-of-birth code is **19**, which the source the file cites
lists as "N/a", assigned to no place (codes 17–20; Wikipedia's "Malaysian identity card" table, read 4 Dec 2026). **That
is what makes the number safe to print:** no real IC can carry PB 19, so the persona's number cannot belong to anyone. A
number with a real place code could coincide with a real person's. Figma's own `764213034679` did not encode its date of
birth (month "42").

### 4.2 The fixed values

- **The demo code** `482913` (`DEMO_CODE`, `onboardingSteps.ts:108`), printed on the code step. A wrong full code shows
  "That isn't the demo code. Enter 482913." and Next does not advance; an incomplete one shows "Enter all 6 digits of
  the demo code." No auto-advance (WCAG 3.2.2).
- **The password** `monarch-demo` (`DEMO_PASSWORD`, `onboardingSteps.ts:125`), shown only on reveal; both fields are
  read-only, so nothing is typed.
- **Country:** Malaysia, the only option.

---

## 5. The honesty rules, and where each is enforced

| rule | enforced by | pinned by |
|---|---|---|
| **No OTP, no eKYC, no bank link.** Nothing is sent and nothing is checked | the code step prints its own code; the scan steps show a SAMPLE card and a sample photo; no `getUserMedia` and no `fetch` in `src/onboarding` or `src/settings` [disk, grep] | B7 (the code rules); Gate 120 Phase B2 live check: 0 requests to another host [reported] |
| **Nothing stored but the flag and the theme** | `onboardingFlag.ts` and `themePreference.ts` are the only writers; onboarding writes nothing to IndexedDB | `onboarding.spec.ts` asserts the stored records are empty and the only `localStorage` key is the flag; B2's live check found the typed strings in no storage [reported] |
| **The draft is session-only** | `useState` in `OnboardingScreen` (R120-4) | B17 (a typed name is gone after Skip and a replay, with no reload) |
| **Never an ID number, password or PIN in storage** | IC, date of birth, gender and password are fixed read-only values from `PROFILE` and `DEMO_PASSWORD`; the code is the demo's own | the same storage assertions; B6 and B8 (read-only) |
| **Nothing labelled AI or smart** | `onboardingCopy.ts` header: `No account, no verification, no "secure", no "smart", no personalisation` | the copy approval (4 Dec) |
| **The persona is a sample** | `PROFILE`, with the PB 19 IC (§4.1) | B14 (one `PROFILE`; no reader spells "Margaret") |
| **Every sign-up step says it is a demo** | `COPY.demoLine` on each step; the welcome's "This is a demo app. There are no real accounts." | the walk states (`ONBOARDING_STATES`) |

---

## 6. The decisions and rulings

### 6.1 Teku's decisions 77–90

77–88 were Teku's, delegated to the review thread on 2 Dec 2026; 89 is Teku's own and 90 delegated, both 4 Dec. All
overturnable. The bases are Gate 118's forks F1–F14 (`gate118-phaseA\REPORT.md` §6). [disk, register §2bf]

| # | decision | one-line reason |
|---|---|---|
| **77 = B** | a clearly labelled demo sign-up: every drawn screen but the live camera and permissions; a demo line on each step; nothing typed stored | Monarch has no server, accounts or identity checks; drawing them as real would pretend |
| **78 = D** | name, address, phone, email editable then discarded; ID, date of birth, gender and password fixed and read-only | a tester can try the inputs without ever typing an identity or a secret |
| **79 = G** | every existing tester sees the welcome once on the first deploy | nobody has the flag; no migration needed |
| **80 = K** | first launch only, plus "Show the welcome again" in Settings | the welcome is a one-time screen that can still be reviewed |
| **81 = L** | "Skip" on every step after the welcome, to Home, marked done | a returning tester is never trapped in sign-up |
| **82 = N** | "Log In" to Home as the demo user, marked done; a demo line under the buttons | there are no accounts to log into |
| **83 = P** | Light / Dark / System on the appearance step and in Settings; System the default, following the OS live | the drawn Standard / Dimmed / High Contrast has no backing themes; overturns Gate 87's 6 = A |
| **84 = S** | no text-size or voice cards | no app-wide text-scale axis and no voice feature exist |
| **85 = U** | no permissions screen; "Finish Setup"; the step bar counts 6 | the app asks for no permission |
| **86 = W** | the persona keeps "Margaret Consuella", with consistent fictional values | the name the frames draw; values chosen so none can be real (§4.1) |
| **87 = Y** | the camera step is a still sample scan of a fictional card stamped SAMPLE | no camera, so nothing is captured |
| **88 = A** | DS `CodeInput`'s 58 px slot-height literal, as shipped (DS G102) | no Figma variable backs it until Teku binds one |
| **89 = A** | (Teku's own, 4 Dec) the welcome logo is Teku's re-exported `logo_monarch_L.svg`, mark and wordmark | the first export held the mark only |
| **90 = D** | (delegated, 4 Dec) the welcome gradient `--brand-blue-600` → `--brand-blue-500` | the drawn gradient failed AA for the small white text |

**The next free Teku decision is 91.**

### 6.2 MVP rulings R120-1 … R120-14 (review thread, 2 Dec 2026; overturnable)

| | ruling | how it was met |
|---|---|---|
| **R120-1** | flag `monarch-mvp:onboarded = '1'` in `localStorage`; Reset data leaves it. **Amended 5 Dec: the replay does not clear it** | §3.3, §3.4 |
| R120-2 | the guard runs after hydration; a deep link lands on the welcome | §3.1 |
| R120-3 | `/welcome`, a history entry per step, Back on `idx`, finishing replaces the welcome's entry with `/`; brand blue in the status area | §3.2; `StatusBarSurface 'brand'` |
| R120-4 | a session-only draft | §3.6 |
| R120-5 | focus to the step's heading (`tabIndex -1`, no ring); one `h1`; "Step X of 6" | on a step change only |
| R120-6 | one `PROFILE` read by Home, Finance, Academy and onboarding | §4.1 |
| R120-7 | System: `resolveTheme`, the pre-paint script, a live listener, harness pins | §3.5; config `colorScheme: 'light'` |
| R120-8 | Settings: Light / Dark / System; "Show the welcome again" | §2.2 |
| R120-9 | the flag pre-set for every existing test | met with Playwright `storageState` in the config, not an init script in `gotoRoute` (§13) |
| R120-10 | honest copy, drafted for approval | `onboardingCopy.ts`; approved 4 Dec with edits |
| R120-11 | `CodeInput` named by the heading; the demo code shown; a wrong full code errors | §4.2 |
| R120-12 | two read-only password fields with a reveal | `trailingAction`, "Show password", `aria-pressed` |
| R120-13 | Name and Address editable; ID, date of birth and gender read-only | as ruled, one height |
| R120-14 | Country: a `Select` with Malaysia, pre-selected; the terms line | the drawn terms line replaced by honest copy; a tap opens a one-option picker view (the Gate 74-B standard) |

**What R120-1 as first written caused.** It said the replay clears the flag. With the flag cleared, the guard sent every
route back to `/welcome`, so device Back from the replayed welcome never returned to Settings and further Backs left the
app — against the standing rule that Back never leaves the app from a screen opened inside it (Gate 116, G67). Phase B
found it; **the review thread's own ruling was the error**, not the build. The amendment (5 Dec) leaves the flag set and
removes `clearOnboarded`, the `onboardingReplay` state field and the replay effect.

### 6.3 DS rulings behind the flow (DS Gate 119, review thread, 2–3 Dec 2026; overturnable)

R119-1 (`CodeInput`: one input over aria-hidden slots, sanitised, end-only); R119-2 (Radio tile with media: ring on the
media, whole-tile focus); R119-3, amended (Field `isReadOnly`: no hover tint, typing border or glow; the ring shows on any
focus because Chromium matches `:focus-visible` on a pointer-focused text input); R119-4 (`trailingAction`: a button with
a 44 px hit area and its own ring); R119-5 (`CodeInput` reuses `FieldMessage`); R119-6 (the unselected tile label ships as
drawn, G101); R119-7 (the 58 px literal, G102); R119-8 (prototype, byte-for-byte build, independent Phase B); R119-9 (gaps
G100–G104); R119-10 (render baseline 1,074 renders in 89 files); R119-11 (the checked, disabled tile takes the disabled
tokens); R119-12 (computed-style pins by the sorted method). [reported, DS Gate 119 Phase B2 §6.1, the commit message]

---

## 7. Standards established

1. **A first-run screen is a guard over the shell plus one device flag, not stored data.** It resets no tester and
   survives Reset data.
2. **A screen that can be replayed must not clear the state that guards it.** Clearing the flag for a replay turned
   Back into a trap (§6.2).
3. **Every test context is seeded once with `storageState`, never with an init script that runs on every navigation**
   (R120-9), so a test can remove the flag and reload.
4. **A demo shows what it would have asked for and says so on the screen:** a printed code, a sample card, read-only
   fixed values, a demo line on every step.
5. **A fictional identity is chosen so it cannot be real** (the unassigned PB 19; RFC 2606's `example.com`), and the
   reason is written beside the value.
6. **One persona record** (`PROFILE`); a new screen that names the user reads it.
7. **The theme resolves in one function and the pre-paint script restates it;** a test pins that the two agree for
   every stored value and OS setting (B11, B15).

---

## 8. Figma-to-code lineage

| frame | what it is | step | component files | walk states |
|---|---|---|---|---|
| `1266:14346` `_01` | welcome | `welcome` | `OnboardingScreen.tsx`, `onboarding.css`, `logo_monarch_L.svg`, `onboardingCopy.ts` | `welcome` |
| `1266:14347` `_02` | country | `country` | the same; DS `Select`, `OptionList` | `welcome-country`, `-country-picker` |
| `1266:14354` `_03` | scan instructions | `scan` | `sample-id-card.svg` | `welcome-scan` |
| `1266:14355` `_04` | camera | `sample` | the same card, a dark surface | `welcome-sample` |
| `1266:14348` `_05` | details | `details` | DS `Field isReadOnly` | `welcome-details` |
| `1266:14350` `_06` | contact | `contact` | DS `Field`, flag `Logo` | `welcome-contact` |
| `1266:14351` `_07` | verification code | `code` | DS `CodeInput` (v2.19.0) | `welcome-code`, `-code-error` |
| `1266:14352` `_08` | password | `password` | DS `Field trailingAction` (v2.19.0) | `welcome-password`, `-password-revealed` |
| `1266:14353` `_09` | appearance | `appearance` | `ThemeChoice.tsx`; DS `Radio layout="tile"` (v2.19.0) | `welcome-appearance` |
| `1266:14349` `_10` | permissions | not built | — | — |

Each of the 12 walk states above is captured at 375 and 430 in light and dark: 48 baselines added. The 12 changed are
`settings`, `settings-reset` and `settings-reset-done` (the tiles replace the switch; a Welcome card is added). Phase A2
re-minted 28 of the 48 for the approved copy, the logo and the gradient. [reported, `CLAUDE.md` Gate 120]

---

## 9. Deviations from Figma

| Figma | shipped | who |
|---|---|---|
| seven-segment step bar ("6 of 7", "7 of 7") | six segments; no permissions step | Decision 85 = U |
| text-size and voice cards on `_09` | absent | Decision 84 = S |
| Standard / Dimmed / High Contrast theme cards | Light / Dark / System tiles | Decision 83 = P |
| a live camera over a real photograph | a still sample photo of a fictional card stamped SAMPLE | Decision 87 = Y |
| editable ID number, date of birth, gender, password | read-only fixed values | Decision 78 = D |
| "Resend code in 29s" | "Demo code: 482913" | R120-11 |
| a terms line on `_02` | honest copy; a one-option picker view | R120-14 |
| the hidden header Link | **Skip** shown on every step | Decision 81 = L |
| gradient `#0972ff` → `#56adff` | `--brand-blue-600` → `--brand-blue-500` | Decision 90 = D (Figma update owed) |
| the logo export filled `icon/primary/default` | `currentColor` under `--mapped-icon-primary-on-color` (the instance's own binding) | Decision 89 = A |
| titles in mixed case; drawn typos | title case, questions in sentence case; typos fixed | the copy approval, 4 Dec |
| an ID number that does not encode its date of birth; a 2026 date of birth; a real email provider | `880530-19-5124`, 1988-05-30, `example.com` | Decision 86 = W |
| welcome buttons 48 tall | 42 (DS `Button l`; the 16 px line height below 768) | not a defect (Gate 78's finding) |
| a pictured iOS keyboard on `_06`–`_08` | the platform's own keyboard | not built |

---

## 10. Deferred and open items

### 10.1 Gaps (register §2bf; DS `CLAUDE.md` Gate 119; none closed by Flow 12)

| gap | what | state |
|---|---|---|
| **G100** | `Field previewState="focus"` adds a class the focus rules do not select | open, DS round |
| **G101** | the unselected tile label `#9eaab9` is 2.36:1 on white in light | open, DS round |
| **G102** | the `CodeInput` slot height has no Figma variable (Decision 88 = A keeps the literal) | open, DS round (Teku binds a variable) |
| **G103** | `Field`'s `:focus-within` lights the typing border for any focused descendant | open, DS round |
| **G104** | `maxLength` truncates pasted text before any sanitiser | open, DS round |
| **G105** | the dark disabled unchecked `Radio` circle is invisible | open, DS round |
| **G106** | a full code dropped on a part-filled `CodeInput` appends | open, DS round |
| **G107** | DS `CodeInput.css:33` still says the 58 px literal is "conditional on Decision 88" | open, DS round (a comment fix) |
| **G108** | `CodeInput` ignores typing over a full value; the user must delete first | open, DS round |
| **G109** | the unselected theme-tile label is 3.32:1 in dark on the app's card | open, DS round |
| **G110** | the drawn status-bar time "9:41" is very faint in dark on Settings and the steps (seen, not measured) | open, UI round |

**Next free gap: G111.** G100–G106 are recorded in the DS repo's `CLAUDE.md` only; G107–G110 in the MVP register §2bf.

### 10.2 Recorded, no number

- At 375 the taller Settings page puts the fixed "Demo data restored." notice over the Reset card (the G75 family).
- "Step X of 6" is the progress bar's name and is not announced by itself; the heading focus announces each step.
- On the development server the step heading is focused on first load (StrictMode runs the effect twice, K2); the
  built app does not.
- No catch-all route (§2.1).

### 10.3 Owed by Teku — the Figma updates (not code)

- **The welcome gradient** to `--brand-blue-600` → `--brand-blue-500` (Decision 90 = D).
- **The Skip link shown** in the step headers (Decision 81 = L; it is hidden in every frame).
- **The earlier tidy-ups already listed in `CLAUDE.md`** and the earlier records: the five non-Round glyphs and the App
  Guide gradient end (`FLOW-2-COMPLETION.md` §9.3); binding a Figma variable for the `CodeInput` slot height (G102).

### 10.4 Hygiene round (priority)

- **The `react-router` patch:** six advisories published 1 Dec 2026, fixed in 7.18.3–7.18.5; installed `react-router`
  and `react-router-dom` are **7.18.2** [disk, `node_modules/*/package.json`]. Not assessed against this app.
- **`npm audit` reports 5 (4 high, 1 moderate)** [reported, Gate 120 Phase B §7]; the re-pin added none.
- **The close-check scripts' "expect 0" weakness** (§14, register §2bg).

---

## 11. Open decisions — Teku's

None is open for Flow 12. Everything the flow needed was decided or delegated (§6.1), and **the next free Teku decision
is 91**. The DS-round gaps (§10.1) carry no decision yet.

---

## 12. Verification and the walk

### 12.1 Gate 120 Phase B (5 Dec 2026) [reported, `gate120-phaseB\REPORT.md`]

Three full runs, **2169 passed / 0 failed** each (5563 / 5495 / 5058 s), 0 `writing actual`, digest unchanged. Live
checks at 375 × 812 in light and dark (touch, history, focus, the theme, blocked storage, nothing stored, contrast).
Mutations: 35 entries — 2 controls as required, 26 proved, 6 survivors, 1 not provable as written. **Verdict: STOP** on
four behaviours no test pinned (a refused flag write, Next on a wrong full code, the draft after leaving, the one
`PROFILE`), one held only by baselines (Date of Birth read-only), and the replay Back defect (§6.2).

### 12.2 The fix (5 Dec 2026) [reported, `gate120-fix\REPORT.md`]

One source change (the replay, R120-1 amended); `onboarding.spec.ts` 23 → 27 (B16–B19; B6, B7, B12, B14 changed). 8 of 8
mutations proved, with a refused syntax-error control and a passing comment-only control.

### 12.3 Gate 120 Phase B2 (5–7 Dec 2026) [reported, `gate120-phaseB2\REPORT.md`]

Three full runs, **2173 passed / 0 failed** each (5215 / 5275 / 5182 s), npm exit 0, 0 `writing actual`, 0 flaky,
digest unchanged. Live checks: **150 passed, 0 failed**; 0 console errors, 0 responses of 400 or more, 0 requests to
another host. Mutations: 29 entries — 2 controls behaved, 25 proved, 2 survivors that are inert mutations (RN3 and RN3b:
a `popstate` listener inside the route's own component is never called). `build:package` exit 0, entry 6,086,549 B,
CSS 235,774 B, 0 `modulepreload`.

### 12.4 The close (7 Dec 2026)

- **All four close-check modes passed** (`staged`, `commit`, `push`, `tag`) [verified].
- **The first `push` run failed** because it ran before Sourcetree's push had landed: `origin/main` still read
  `208c0fa`. The rerun passed. **Operator timing, not a defect** [verified].
- `mvp-gate120` is on the remote, pointing at `58b0d0e5…` (tag object `e1ec01e3118b286696f3f0171b38447beed99711`) [disk,
  `git ls-remote`].
- **Netlify Published on `main@58b0d0e`** — Teku's screenshot [reported].

### 12.5 The device walk, 7 Dec 2026

On Teku's Android phone in Chrome at `monarchmvp.netlify.app`: **all good** [reported]. It covered:

- the welcome, and Back leaving the app;
- every step with the persona's values;
- the code errors and `482913`;
- the password reveal;
- the theme tiles, and System following the phone;
- Finish to Home;
- the Settings theme;
- the replay: Back to Settings from the welcome, Log In, Skip and Finish.

**NOT verified** (not reported from the walk):

- TalkBack heading announcements;
- the status strip in the installed app (home-screen PWA);
- Reset demo data followed by a reload;
- **WebKit / iOS, which has never been tested** for this flow.

---

## 13. Corrections to the record

All insert-only except the four slips Gate 121 was asked to fix, which are corrected in place and listed here.

- **R120-1 amended (5 Dec 2026).** The ruling as first written (the replay clears the flag) caused the replay Back defect
  (§6.2). The amendment leaves the flag set. Where `CLAUDE.md` describes `clearOnboarded`, the `onboardingReplay` field or
  mutations M11, M12 and M14, it describes the mechanism before the amendment; those lines are left as written.
- **"Eight screens after it", not "six steps".** Phase B's commit message said "the welcome screen and six steps" and then
  named eight. B2 corrected the sentence before the commit; the committed message reads "eight screens after it" [disk,
  `git log -1 --format=%B 58b0d0e`]. The step bar counts six.
- **B2's temporary links in Phase B's folder.** B2's copy of `census-modules.ps1` still pointed at
  `gate120-phaseB\census`, so its first run created junctions (93 + 158) inside Phase B's folder. They were removed at
  once with `rmdir`; 0 reparse points were left, the real `node_modules` stayed intact, and nothing real was touched
  [reported, B2 §11].
- **Slip 1 — the register's R120-9 line** gave the old reason (that an init script would "undo a test's own 'Show the
  welcome again'"); the replay no longer clears anything. Corrected at Gate 121 to the reason that holds: an init script
  runs on every navigation, including a reload, so it would put the flag back under a test that removes it and reloads,
  and it would not reach navigations that bypass `gotoRoute`.
- **Slip 2 — two headings said "G109"** (`CLAUDE.md`'s Gate 120 "Corrections" bullet and the register §2bf subheading)
  while their bodies give G111. Corrected at Gate 121 to name what each covers.
- **Slip 3 — `e2e/harness.ts`'s comment above `ONBOARDED_STORAGE_STATE`** gave the same stale reason as slip 1. Comment
  corrected at Gate 121; no code changed.
- **Slip 4 — the close-check "expect 0" weakness** is recorded in register §2bg, not fixed here (§14).
- **The MVP register's R117-8 said "next free gap G100";** DS Gate 119 then opened G100–G106, and Gate 120 opened
  G107–G110. Already corrected at Gate 120; next free G111.
- **Corrected at Gate 122 (Gate 121 Phase B, `gate121-phaseB\REPORT.md` §3, NITs 1–3), in place:**
  - **Slip 1's reason, again.** It said an init script "would not reach the six specs that navigate without
    `gotoRoute`". The count of six is right, but four of those specs also call `gotoRoute`, so the sentence overstated.
    It now reads "would not reach navigations that bypass `gotoRoute`", here and in the register's R120-9 line. The
    `harness.ts` comment was already exact and is unchanged.
  - **§5 quoted the copy rule in single quotes** (`no 'secure', no 'smart'`); `onboardingCopy.ts:9-10` uses double
    quotes. The quotation now matches the source.
  - **§10.1 called G110 "faint";** the register says "very faint". Now "very faint".
  - **§15.2 called Flow 3's record an outline** with `[to fill]` markers; true at Gate 121. Gate 122 finished it, and the
    row now says so. §16 items 3 and 4 record the Gate 121 brief's premises and are left as written.

---

## 14. Process lessons

1. **A ruling that clears a guard's state can turn Back into a trap.** Test a replay's history, not only its screens.
2. **A mutation can be inert by construction.** RN3 and RN3b registered a `popstate` listener inside the route's own
   component; the router's handler runs first and React removes the listener before its turn. Trace a survivor before
   calling it a test gap.
3. **The close-check scripts' "expect 0" checks discard git's exit code** (unstaged, untracked, deleted, working-tree
   entries, co-author lines), so one failed or interrupted git call reads as `0` and passes that line. Neighbouring checks
   need real output, so a broken repo still stops. Recorded in register §2bg; fixed in Gate 121's own close script.
4. **A `push` check run before the push has landed fails.** Wait for Sourcetree to finish, then run it.
5. **SIGINT from `timeout` is sometimes ignored by the close-check script**, which then runs to its true verdict
   (Gate 120 Phase B and B2; DS Gate 119 Phase B2).
6. **A census script copied between folders must be re-pointed and must refuse a missing target** (B2's slip, §13).

---

## 15. What Flow 12 hands on, flow status, and the gate list

### 15.1 Hands on

- **Every screen that names the user reads `PROFILE`.**
- **The theme has three settings and System is the default;** any new theme control uses `resolveTheme` and keeps the
  pre-paint script in step.
- **A new first-run or replayable screen** follows §7, items 2 and 3.
- **The DS round owns** G100–G109; **the UI round owns** G110 and the G75-family notice.
- **Persistence:** nothing of Flow 12 is stored beyond the flag; `seedFingerprint` and the schema are unchanged.

### 15.2 Flow status

**Every flow, 1 to 12, is built** [disk, `CLAUDE.md`]. **Not every flow has a finished completion record:**

| flow | record |
|---|---|
| 1 Homepage, 7 Finance overview and holdings, 8 Transactions | **none** — built before the record convention began (the first, `FLOW-9-COMPLETION.md`, was written at Gate 65) |
| 2, 4, 5, 6, 9, 10, 11 | `FLOW-N-COMPLETION.md`, finished |
| 3 Steward | `FLOW-3-COMPLETION.md`, an outline from Gate 116 Phase A, **finished at Gate 122** |
| 12 Onboarding | this file |

### 15.3 The gate list

In opening order. Numbers follow when a gate **opened**.

| gate | repo | what | commit / tag | date | tests at close |
|---|---|---|---|---|---|
| **118** | MVP | Flow 12 investigation, Phase A only; forks F1–F14; **no commit, no tag** | — | 2026-12-02 | 2050 in 57 (measured) |
| **119 DS** | DS | `CodeInput`; `Field isReadOnly`; `Field trailingAction`; `Radio layout="tile"` + `media`. Phase B found four survivors (C12, S07, H09, P04), fixed test-only; B2 passed; CI #87 green [reported] | `v2.19.0` `dd9802aee5a607519e7ad5a5f130b00da46ef26a` (tag object `7386ee0c31f47b134f9133489b9825bf899e14c4`) [disk] | commit 2026-12-04 01:01 +0800 | 1,964 / 96 (DS) [reported] |
| **120** (Phase A, A2, build, Phase B, fix, B2, close) | MVP | Flow 12, Onboarding; Decisions 77–90; re-pin v2.19.0; R120-1 amended | `mvp-gate120` `58b0d0e5740e1ad73805510ab016075b62e4ef54` (tag object `e1ec01e3118b286696f3f0171b38447beed99711`) [disk] | A and A2 4 Dec; build, Phase B and fix 5 Dec; B2 5–7 Dec; commit 2026-12-07 22:36 +0800; tag 22:38 +0800 | **2173 in 58** / 680 |
| 121 | MVP | this record (documents and one comment) | `mvp-gate121` (Teku tags) | 2026-12-07 | 2173 in 58 / 680 |

The last gate before Flow 12 is `mvp-gate117` (`208c0fa01d703645982bbc90c78571069428d778`) [disk].

---

## 16. Premises of the Gate 121 brief that disk qualified

1. **Every Step 0 premise held** — clean tree; `HEAD` = `origin/main` = `mvp-gate120^{}` = `58b0d0e5…`; 104 tags; user
   email the noreply address. Nothing stopped.
2. **Every carried figure held:** 2173 tests in 58 files; 680 baselines; 93 paths with 59 added (34 modified, 0
   deleted); DS v2.19.0; next free G111 and decision 91; section `2bg`.
3. **"Read Flow 3's record and the one before it."** Flow 3's record is an outline (§15.2), so this file follows Flow 2's
   structure, the most recent finished record.
4. **"Confirm every flow, 1 to 12, is built and recorded."** All are built; Flows 1, 7 and 8 have no completion record and
   Flow 3's is an outline (§15.2).
5. **"CI #87 green", "Netlify Published", "the walk: all good"** are carried from the brief and could not be re-derived:
   `gh` is not installed on this machine, and the walk and the deploy are Teku's.
6. **"The register's R120-9 line gives a stale reason."** Held: register §2bf line 6386 (B2 §9.2). So did the harness
   comment the brief places "around line 128": lines 123–130 [disk].

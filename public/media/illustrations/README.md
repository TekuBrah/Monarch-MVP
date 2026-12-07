# Illustrations

Decorative artwork drawn by the app's own surfaces (not a transaction mark, not a promotion). Resolved by
`illustrationUrl` in `src/config/media.ts`. Gate 103, R103-12.

## `shield.png` — the high-risk alert's education overlay (Gate 103)

| | |
|---|---|
| file | `shield.png` |
| dimensions | **512 x 512**, RGBA (PNG colour type 6), transparent corners |
| bytes | 15,841 |
| sha256 | `f0e45047a4830a63e3cc76f1315fa99e36993d730c4ba106aaf4df74cf8e1678` |
| visible art | (68, 55)–(494, 468), i.e. 426 x 413 px |
| consumer | `HighRiskTransferAlert.tsx`, the education view (Figma `1266:14383`, image node `895:8677`) |
| rendered | 82 x 82 CSS px, so the visible art is 68.23 x 66.15 CSS px — **6.24x** source px per CSS px |

**PROVENANCE — Decision 37 (Teku, Nov 2026): Teku's own export of the shield and sparkle**, supplied after Gate 103's
first Phase A found the Figma fill to be a 1.92x crop of a mockup. Committed exactly as given: not re-encoded,
cropped or resized (byte-identical to `D:\Claude\_assets\shield\shield-512.png`). Its original name was
`shield-512.png`; only the name changed.

**DECORATIVE**, so `alt=""`. The words beside it carry the meaning.

**FRAMING (R103-13).** Figma's 81 x 80 slot shows the art at (10.42, 7.81), 68.24 x 66.15. An 82 x 82 square centred
on the slot reproduces that to within 0.03 px; see `transfer.css`.

**DARK MODE — measured, no white outline shows.** The gap between the sparkle and the shield is a TRANSPARENT
cut-out in the artwork, not a white stroke, so on the dark card it reads as the card surface. Rendered at 375, DPR 2:
0 near-white pixels in the 60 x 50 device-px region around the sparkle in dark, 1,900 in light (the white card).

## `academy-mark.svg` — the Academy level cards' watermark (Gate 109)

| | |
|---|---|
| file | `academy-mark.svg` |
| dimensions | **111 x 75.5646** (its own `width` / `height` attributes; viewBox the same) |
| bytes | 862 |
| sha256 | `327ca0ff782e41d271c34da5618dce8cc0fc2084e243f9f0a79c52e59baef8a9` |
| consumer | `AcademyScreen.tsx`, both level cards (Figma `1266:14274` and `1266:14275`, vector `Group 279`, `logo_monarch_L`) |
| rendered | at its own size, 20 % opacity, `mix-blend-mode: overlay`, 12 from the card's top and 10 from its left |

**PROVENANCE: the vector exactly as the Figma remote connector serves it** for `Group 279` (read 20 Nov 2026),
saved byte for byte. White fill (`fill="white"`). The DS has no white Monarch mark at this size; the Gate 109 record
carries that as a fork for Teku (ship the Figma vector here, or add a mark to the DS).

**DECORATIVE**, so `alt=""`.

## `spotlight-budgets.png` — the New Feature Spotlight picture (Gate 109)

| | |
|---|---|
| file | `spotlight-budgets.png` |
| dimensions | **384 x 832**, RGB (PNG colour type 2, 8 bit), no alpha |
| bytes | 179,194 |
| sha256 | `92b418e934869422e3a046111baf31bdd637f3a68a8f41fa15cb36d929152aef` |
| consumer | `AcademyScreen.tsx`, the App Guide's "New Feature Spotlight" card (Figma `1266:14274`) |
| rendered | 128 CSS px wide (`--brand-scale-1600`), so 384 device px at DPR 3 — **exactly 3x**, no oversupply |

**PROVENANCE — Decision 48: a screenshot of Monarch's own Budget tab**, taken by the census harness (Gate 109
Phase A2, 20 Nov 2026) at 375 x 812, DPR 3, light theme, with the harness clock pinned to 15 Aug 2026 and the seed
data: `/finance` with the Budget tab selected through its own control, animations finished, pointer parked.
No device frame. It shows the Monarch Budget and Entertainment cards, Add New Budget, the FAB and the nav bar.

**RESAMPLED (R109-5, 21 Nov 2026).** The 1125 x 2436 capture (678,643 bytes, sha256 `f6b53457…ab226`) was reduced to
**384 x 832** with Lanczos (`sharp` 0.35.5, `kernel: 'lanczos3'`, `fit: 'fill'`), no sharpening and no crop; the aspect
is 0.4615 against the capture's 0.4618 (832 against 831.5, within 1 px). The `pHYs` density chunk was removed, so the
file holds only `IHDR`, `IDAT` and `IEND`. 128 CSS px x DPR 3 = 384, so the file is the size the slot needs at the
largest device pixel ratio the harness measures; a 4x display would see a slight upscale. Re-capture at 1125 x 2436 and
resample again if the Budget tab's design changes.

**DECORATIVE**, so `alt=""`: the card's own line, "Introducing budgets", says what it shows.

**IT DOES NOT FOLLOW THE APP.** It is a picture of the seed's Budget tab on 15 Aug 2026; a tester who edits their
budgets sees different figures on the real tab. Re-capture it if the Budget tab's design changes.

## `logo_monarch_L.svg` — the welcome's logo (Gate 120) — kept in `src/onboarding/`

**It lives at `src/onboarding/logo_monarch_L.svg`, not in this folder**: it is imported as a component
(`?react`, the DS icon pattern) so that `currentColor` can take a token, and Vite does not import from `public/`.

| | |
|---|---|
| file | `src/onboarding/logo_monarch_L.svg` |
| dimensions | **150 x 150** (`width` / `height` and viewBox) |
| bytes | 3,040 |
| sha256 | `e6aa0d6ca3e4439c644579512418d920f4ddad8d1860298db0280c44454cebb1` |
| art | the mark (x 8–141, y 22–96.8) and the "MONARCH" wordmark (y 112.3–128), 15 outlined paths, no `<text>` |
| consumer | `OnboardingScreen.tsx`, the welcome (Figma `_01` `1266:14346`, instance `logo_monarch_L`) |
| rendered | 150 x 150 CSS px, inline, `color: var(--mapped-icon-primary-on-color)` (the instance's own binding) |

**PROVENANCE (Decision 89 = A, Teku, 4 Dec 2026): Teku's re-export of Figma `logo_monarch_L`**, mark and wordmark,
supplied at `D:\Claude\_handoffs\gate120-assets\logo_monarch_L.svg` (2,965 bytes, sha256
`e951dc9a0220548bb675b49291809e612d76120e286cdabf22085058d0eda72a`).

**ONE CHANGE TO THE EXPORT: THE FILL ATTRIBUTES.** The 15 paths' `fill="#046EFF"` became
`fill="currentColor"`. The paths and every other byte are Teku's (LF line endings kept). The export carries
`icon/primary/default`; the welcome's drawn instance binds `icon/primary/on-color` (white), so the container uses
that token.

It replaced the first Gate 120 export (the mark only, white) and the "MONARCH" text set under it in code.

The SVG carries `role="img"` and `aria-label="Monarch"`.

## `sample-id-card.svg` — the sample scan (Gate 120)

| | |
|---|---|
| file | `sample-id-card.svg` |
| dimensions | **648 x 378** (viewBox the same) |
| bytes | 1,972 |
| sha256 | `b415ea565295ac8e5d22f1708b650cc201d57e9ae4bb7c8f08f3402413a6e594` |
| consumers | `OnboardingScreen.tsx`, the scan instructions (`_03`, 216 wide) and the sample scan (`_04`, 80% of the 343 frame) |
| rendered | 216 CSS px on `_03` (3.0x its nominal width) and up to 318.4 on `_04` at 430 (2.04x). It is a VECTOR, so it draws sharp at any size; the nominal 648 x 378 is `_03`'s 216 x 126 at 3x |

**A FICTIONAL SAMPLE, NOT A COPY OF ANY REAL DOCUMENT** (Decision 87 = Y). Drawn for Gate 120 in code by Claude: a
generic card reading "SAMPLE ID CARD", a silhouette, grey lines, the number `000000-00-0000`, and a red "SAMPLE"
stamp. It carries no national coat of arms or any official emblem, no "MyKad" or "Kad Pengenalan" wording, no chip,
hologram or real layout. Its text is set in Poppins with Arial and sans-serif as fallbacks; inside an `<img>` a web
font does not load, so it renders in Arial.

**DECORATIVE**, so `alt=""`: the step's heading and text say what it is.

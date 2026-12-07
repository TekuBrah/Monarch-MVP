/**
 * ─────────────────────────── THE DEMO PERSONA — Gate 120 ───────────────────────────
 *
 * One record for the demo user, read by Home, Finance, the Academy and onboarding
 * (R120-6, pulling R109-4 forward). Until this gate the first name was three
 * literals (`HomepageScreen.tsx`, `FinanceScreen.tsx`, `academy.ts`).
 *
 * EVERY VALUE IS FICTIONAL, AND EACH ONE WAS CHOSEN SO IT CANNOT BE SOMEONE'S
 * (Decision 86 = W keeps "Margaret Consuella", the name Figma `_05` draws):
 *
 *  - `idNumber` `880530-19-5124`. The first six digits are the date of birth
 *    (30 May 1988). Digits 7–8 are the place-of-birth code, and 19 is listed as
 *    "N/a" — assigned to no place — in Wikipedia's "Malaysian identity card"
 *    table (codes 17–20; read 4 Dec 2026). The last digit is even, which
 *    community sources describe as the female convention [reported, not from a
 *    primary source]. Figma's `764213034679` did not encode its own date of birth
 *    (inventory A4: month "42").
 *  - `dateOfBirth` 1988-05-30, consistent with the ID number. Figma drew
 *    30/05/2026 — a date in the future (inventory A1).
 *  - `email` at `example.com`, a domain reserved for documentation by RFC 2606.
 *    Figma drew an address at a real provider.
 *  - `phone` is the number Figma's contact step draws. No Malaysian mobile range
 *    documented as unallocated or reserved for fiction could be cited (MCMC's
 *    numbering plan reserves unassigned numbers for planning but names no
 *    fiction range), so the code step shows it partly masked and the record says
 *    so. The contact and code steps print ONE number (inventory A3 fixed).
 *  - `address` is Figma's. It names no street number or unit, and no real
 *    private address of that name was found.
 *
 * NOTHING HERE IS STORED, AND NOTHING THE USER TYPES IN ONBOARDING CHANGES IT.
 * Onboarding pre-fills its draft from this record and discards the draft at the
 * end (Decision 78 = D).
 */
export interface Profile {
  /** "Hi, Margaret", the header avatar's name, "Start here, Margaret". */
  firstName: string
  fullName: string
  /** The `MediaSlot` that holds the photograph (`config/media.ts`). */
  photoSlot: 'profile'
  /** Shown read-only in onboarding (Decision 78 = D). */
  idNumber: string
  /** `YYYY-MM-DD`, printed through `format.ts`. */
  dateOfBirth: string
  gender: string
  phone: string
  /** The phone number as the code step prints it: the middle digits hidden. */
  phoneMasked: string
  email: string
  address: string
}

export const PROFILE: Profile = {
  firstName: 'Margaret',
  fullName: 'Margaret Consuella',
  photoSlot: 'profile',
  idNumber: '880530-19-5124',
  dateOfBirth: '1988-05-30',
  gender: 'Female',
  phone: '+60 19-872 8300',
  phoneMasked: '+60 19-••• 8300',
  email: 'margaret.consuella@example.com',
  address: 'Lake View Park, Block 3, Damansara',
}

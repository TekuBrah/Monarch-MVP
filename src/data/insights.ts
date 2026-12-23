import { offerMonthlySaving, spendingComparison, toSen } from './derive'
import { formatMyr, formatPercentWhole, formatPeriod } from './format'
import type {
  Commitment,
  CommitmentOffer,
  FeatureCard,
  PromoMessage,
  SmartInsight,
  Transaction,
} from './types'

/**
 * Homepage_Fiat's blocks: the Insights carousel, the Monarch Academy promo, and
 * the features-and-education tiles; and the savings insight's copy, which states
 * the same offer the first card does.
 *
 * COLOUR DISCIPLINE (architecture §3.4, inventory §7). Not one hex value
 * appears below. Two mechanisms carry every bit of colour:
 *
 * - `titleToken` holds a token NAME as a plain string. The screen composes
 *   `var(--<name>)`, which the DS `CardSmartInsights` accepts through its
 *   `titleColor` prop — documented there as "CSS color (e.g.
 *   var(--brand-cyan-500))".
 * - `variant` on the feature tiles is a DS enum. The tile's own CSS resolves it
 *   to `--brand-orange-400` / `--brand-green-400` / `--brand-purple-400`; the
 *   MVP never names the value.
 *
 * That is the "identity carried by a component, not by a value" shape the
 * inventory's colour register asks Flow 1 to be pushed toward.
 */

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE THREE CARDS ARE COMPUTED — Gate 128 (G88; R128-1 … R128-3).
 *
 * Figma's three (`1266:14402`: "Save 30%", "RM 140.82 left to pay by 31 July",
 * "- RM 580 … healthcare up 12%") were seeded here as fixed text until this gate,
 * and the records supported none of them. Each card keeps the drawn IDEA — a
 * saving, the bills, the month's spending — and states only what a rule over the
 * user's own records says. A card with nothing behind it is not drawn.
 *
 * NO CARD SAYS WHAT TO DO, and no figure is stored. `e2e/insights.spec.ts` pins
 * every rule, over the seed and over records it makes up.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export interface HomeInsightsInput {
  transactions: Transaction[]
  commitments: Commitment[]
  offers: CommitmentOffer[]
  /** The year a date is read against (Decision 14B): this calendar year. */
  referenceYear: number
}

/* A figure or a date never breaks across a line: non-breaking spaces inside each,
   while a range may still break at its " - ". The Steward's own rule. */
const keep = (text: string) => text.replace(/ /g, '\u00a0')
const money = (value: number) => keep(formatMyr(value))
const period = (window: { from: string; to: string }, referenceYear: number) =>
  formatPeriod(window.from, window.to, referenceYear).split(' - ').map(keep).join(' - ')

export function homeInsights(input: HomeInsightsInput): SmartInsight[] {
  return [offerInsight(input), commitmentsInsight(input), spendingInsight(input)].filter(
    (card) => card !== null,
  )
}

/** "RM 50.00 less / a month with a sample Maxis Internet offer". The first offer
 *  that is cheaper than the commitment it names. */
function offerInsight({ commitments, offers }: HomeInsightsInput): SmartInsight | null {
  for (const offer of offers) {
    const commitment = commitments.find((c) => c.id === offer.commitmentId)
    if (!commitment) continue
    const saving = offerMonthlySaving(commitment, offer)
    if (saving <= 0) continue
    return {
      id: 'offer-saving',
      title: `${money(saving)} less`,
      titleToken: 'brand-cyan-500',
      description: `a month with a sample ${offer.provider} ${commitment.name} offer`,
      icon: 'wifi',
      linkLabel: 'View',
      destination: { screen: 'commitment', commitmentId: commitment.id },
    }
  }
  return null
}

/**
 * "RM 2,055.00 / a month across 7 commitments": the monthly ones, added up.
 *
 * NO DUE DATE, ON PURPOSE. Figma draws "left to pay by 31 July"; nothing records
 * what has been paid, and every stored due date passes one day on a real phone,
 * where "a month" stays true. A yearly commitment is left out rather than divided
 * by twelve: no one is charged that.
 */
function commitmentsInsight({ commitments }: HomeInsightsInput): SmartInsight | null {
  const monthly = commitments.filter((c) => c.cadence === 'monthly')
  if (monthly.length === 0) return null
  const total = monthly.reduce((sen, c) => sen + toSen(c.amount), 0) / 100
  const logos = monthly.flatMap((c) => (c.logo.kind === 'brand' ? [c.logo.name] : [])).slice(0, 2)
  return {
    id: 'commitments',
    title: money(total),
    titleToken: 'mapped-text-default-default',
    description: `a month across ${monthly.length} ${monthly.length === 1 ? 'commitment' : 'commitments'}`,
    logos,
    logoOverflow: monthly.length - logos.length,
    linkLabel: 'Plan',
    destination: { screen: 'finance-plans' },
  }
}

/**
 * "RM 686.09 spent / 01 Sept - 12 Sept, 27% less than 01 Aug - 12 Aug".
 *
 * THE STEWARD'S OWN COMPARISON (`spendingComparison`), so this card and its answer
 * to "Am I spending more than last month?" cannot disagree. The newest ledger row
 * sets the days: when a tester sends money months after the seed ends, the days
 * before have nothing in them, and the card then prints the total and no
 * percentage. The title is neutral either way — red would call a fall bad.
 */
function spendingInsight({ transactions, referenceYear }: HomeInsightsInput): SmartInsight | null {
  const comparison = spendingComparison(transactions)
  if (comparison === null) return null
  const { current, previous, pct, direction } = comparison
  const days = period(current, referenceYear)
  const before = period(previous, referenceYear)
  return {
    id: 'spending',
    title: `${money(current.spent)} spent`,
    titleToken: 'mapped-text-default-default',
    description:
      pct === null
        ? days
        : direction === 'same'
          ? `${days}, the same as ${before}`
          : `${days}, ${formatPercentWhole(pct)} ${direction} than ${before}`,
    icon: 'icon_track_spending',
    linkLabel: 'View',
    destination: { screen: 'finance-transactions' },
  }
}

// ─────────────────────────────── the savings insight's copy (Gate 128, G112) ──

/**
 * What the offer is called on the banner and the insight. Figma draws "Maxis
 * Promotion Available" (`1266:14341`, `1266:14343`). The offer is typed into
 * `offers.ts` and its prices are not Maxis's, so the name says so (R128-7).
 */
export function sampleOfferName(offer: CommitmentOffer): string {
  return `Sample ${offer.provider} Offer`
}

/** What Monarch does not do with the offer. The first two are what the figure
 *  leaves out (R128-6); the last three are Figma's (`1266:14342`). */
export const SAVING_NOT_DONE = [
  'Check contract or switching fees',
  'Look for other offers',
  'Change your plan automatically',
  'Share your personal data',
  'Contact providers on your behalf',
]

/** The education panel's words that name a price or a provider, from the two
 *  records it compares: nothing in it is typed twice. */
export function savingExplained(
  commitment: Commitment,
  offer: CommitmentOffer,
): { why: string; compared: string[] } {
  return {
    why: `This is a sample ${offer.provider} offer stored in the demo. It costs less than your ${commitment.name} plan.`,
    compared: [
      `Your plan: ${money(commitment.amount)} a month`,
      `The offer: ${money(offer.amount)} a month`,
      `The difference: ${money(offerMonthlySaving(commitment, offer))} a month`,
    ],
  }
}

/**
 * The `❖ System message` block.
 *
 * A6 — RESOLVED. The Section placement (`0:569`) renders a literal `{title}`
 * placeholder above real copy. The MAIN COMPONENT it is an instance of
 * (`934:8630`) renders "Monarch Academy" in that same slot, so the real copy
 * already exists in the file and did not have to be written. Per the standing
 * note that 5.3 reads from main components rather than Section placements, that
 * is what is used here — no invented headline.
 */
export const ACADEMY_PROMO: PromoMessage = {
  id: 'academy',
  title: 'Monarch Academy',
  subtitle: 'Master Your Money & Monarch',
  linkLabel: 'Explore',
}

export const FEATURE_CARDS: FeatureCard[] = [
  {
    id: 'stocks',
    // Decision 55 (Gate 109): Title Case, as every short label in the app.
    title: 'Buy and Sell Stocks',
    icon: 'icon_stocks',
    variant: 'orange',
  },
  {
    id: 'track-spending',
    title: 'Track Spending',
    icon: 'icon_track_spending',
    variant: 'green',
  },
  {
    id: 'smart-insights',
    // Decision 61 (Gate 127): no "Smart" over a rule or a seed. The id stays.
    title: 'Insights',
    icon: 'icon_aiinsights',
    variant: 'purple',
  },
]

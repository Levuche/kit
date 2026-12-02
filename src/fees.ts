/**
 * What a sale splits into: what the buyer pays, Levuche's fee, Stripe's card
 * fee (an estimate) and what the creator gets. One calculation, in integer
 * minor units (cents for USD), so levuche.com/fees, Start selling, every sale
 * card, the publish summary and See what buyers see show the same numbers.
 *
 * No fee number lives here. The fee is the one Buildbase fee rule, read at
 * run time and passed in as a `FeeRule`; Stripe's estimate is passed in the
 * same way. The rounding must reproduce Buildbase's Money preview to the cent
 * (the golden fixture in `test/fee-split.fixture.ts`).
 */

/**
 * How a part worked out from a percentage is rounded to whole minor units.
 *
 * - `half-up`: halves go up (32.5 is 33).
 * - `half-even`: halves go to the even neighbour (32.5 is 32, 33.5 is 34).
 * - `down`: always down (32.9 is 32).
 * - `up`: always up (32.1 is 33).
 */
export type FeeRounding = 'half-up' | 'half-even' | 'down' | 'up';

/**
 * Levuche's fee rule, as Buildbase holds it: a percentage, a fixed part and a
 * minimum. The app maps Buildbase's rule onto this shape; kit never reads
 * Buildbase itself.
 */
export interface FeeRule {
  /** The percentage in basis points, a whole number: 1% is 100. */
  percentBps: number;
  /** A fixed part added to every paid sale, in minor units of `currency`. */
  fixedMinor: number;
  /** The smallest fee on a paid sale, in minor units of `currency`. */
  minimumMinor: number;
  /**
   * The currency `fixedMinor` and `minimumMinor` are in. Needed only when
   * either is above 0: a sale in another currency is then refused.
   */
  currency?: string;
  /** How the percentage part is rounded. Default `half-up`. */
  rounding?: FeeRounding;
}

/**
 * Stripe's card fee as an estimate: a percentage and a fixed part. It differs
 * by card and country, so screens say "about".
 */
export interface StripeFeeEstimate {
  /** The percentage in basis points, a whole number: 1% is 100. */
  percentBps: number;
  /** A fixed part per card payment, in minor units of `currency`. */
  fixedMinor: number;
  /**
   * The currency `fixedMinor` is in. Needed only when it is above 0: a sale
   * in another currency is then refused.
   */
  currency?: string;
  /** How the percentage part is rounded. Default `half-up`. */
  rounding?: FeeRounding;
}

/** Every fee rule the app knows: one today, one per selling type later. */
export interface FeeRules {
  /** The rule for every selling type without one of its own. */
  default: FeeRule;
  /** Rules for single selling types, by type key. */
  types?: Readonly<Record<string, FeeRule>>;
}

/** The four lines of a sale, in integer minor units of `currency`. */
export interface FeeSplit {
  /** The sale's currency, lower case. */
  currency: string;
  /** A free claim: every line is 0 and no fee is taken. */
  free: boolean;
  /** What the buyer pays (the price before tax). */
  buyerPays: number;
  /** Levuche's fee. */
  fee: number;
  /** Stripe's card fee, an estimate. */
  stripeFee: number;
  /** What the creator gets, an estimate: `buyerPays - fee - stripeFee`. */
  creatorGets: number;
}

/** The four lines a screen shows, in order. */
export type FeeSplitLine = 'buyerPays' | 'fee' | 'stripeFee' | 'creatorGets';

/** The words for the four lines, in the order screens show them. */
export const FEE_SPLIT_LABELS = {
  buyerPays: 'Buyer pays',
  fee: 'Levuche fee',
  stripeFee: "Stripe's card fee, about",
  creatorGets: 'You get about',
} as const satisfies Record<FeeSplitLine, string>;

/** A rule that takes no fee (Buildbase's rule set to none). */
export const NO_FEE: Readonly<FeeRule> = Object.freeze({
  percentBps: 0,
  fixedMinor: 0,
  minimumMinor: 0,
});

const BPS_PER_WHOLE = 10_000;

/** The rule for a selling type: its own if it has one, else the default. */
export function feeRuleFor(typeKey: string, rules: FeeRules): FeeRule {
  const types = rules.types;
  const own = types && Object.hasOwn(types, typeKey) ? types[typeKey] : null;
  return own ?? rules.default;
}

/**
 * A rule's percentage as a share, for `formatPercent`: 500 basis points is
 * 0.05, shown as "5%".
 */
export function feeShare(rule: Pick<FeeRule, 'percentBps'>): number {
  checkBps(rule.percentBps, 'percentBps');
  return rule.percentBps / BPS_PER_WHOLE;
}

/**
 * Splits a sale of `amountMinor` (the price before tax, in minor units of
 * `currency`) into what the buyer pays, Levuche's fee, Stripe's estimated
 * card fee and what the creator gets.
 *
 * - The fee is the percentage part (rounded by the rule) plus the fixed
 *   part, raised to the minimum, and never more than the sale.
 * - Stripe's estimate is its percentage part (rounded) plus its fixed part,
 *   and never more than what is left after the fee, so no line is negative
 *   and the lines always add up.
 * - A free claim (`amountMinor` 0) takes no fee and no Stripe fee.
 *
 * Throws a `RangeError` when an amount, a percentage or a currency is
 * wrong, so a screen never shows a made-up number.
 */
export function feeSplit(
  amountMinor: number,
  currency: string,
  rule: FeeRule,
  stripeEstimate: StripeFeeEstimate
): FeeSplit {
  checkMinor(amountMinor, 'amountMinor');
  const code = currency.trim().toLowerCase();
  if (!/^[a-z][a-z][a-z]$/.test(code)) {
    throw new RangeError(`feeSplit: "${currency}" is not a currency code`);
  }
  checkRule(rule, code);
  checkEstimate(stripeEstimate, code);

  if (amountMinor === 0) {
    return {
      currency: code,
      free: true,
      buyerPays: 0,
      fee: 0,
      stripeFee: 0,
      creatorGets: 0,
    };
  }

  const percentFee = percentPart(amountMinor, rule.percentBps, rule.rounding);
  const fee = Math.min(
    amountMinor,
    Math.max(percentFee + rule.fixedMinor, rule.minimumMinor)
  );

  const stripePercent = percentPart(
    amountMinor,
    stripeEstimate.percentBps,
    stripeEstimate.rounding
  );
  const stripeFee = Math.min(
    amountMinor - fee,
    stripePercent + stripeEstimate.fixedMinor
  );

  return {
    currency: code,
    free: false,
    buyerPays: amountMinor,
    fee,
    stripeFee,
    creatorGets: amountMinor - fee - stripeFee,
  };
}

/** `amountMinor × bps / 10 000`, rounded, in exact integer arithmetic. */
function percentPart(
  amountMinor: number,
  bps: number,
  rounding: FeeRounding = 'half-up'
): number {
  const numerator = BigInt(amountMinor) * BigInt(bps);
  const denominator = BigInt(BPS_PER_WHOLE);
  const quotient = numerator / denominator;
  const twiceRest = (numerator % denominator) * 2n;
  let rounded = quotient;
  switch (rounding) {
    case 'down':
      break;
    case 'up':
      if (twiceRest > 0n) rounded += 1n;
      break;
    case 'half-up':
      if (twiceRest >= denominator) rounded += 1n;
      break;
    case 'half-even':
      if (
        twiceRest > denominator ||
        (twiceRest === denominator && quotient % 2n === 1n)
      ) {
        rounded += 1n;
      }
      break;
    default:
      throw new RangeError(`feeSplit: unknown rounding "${String(rounding)}"`);
  }
  return Number(rounded);
}

function checkRule(rule: FeeRule, currency: string): void {
  checkBps(rule.percentBps, 'rule.percentBps');
  checkMinor(rule.fixedMinor, 'rule.fixedMinor');
  checkMinor(rule.minimumMinor, 'rule.minimumMinor');
  if (rule.fixedMinor > 0 || rule.minimumMinor > 0) {
    checkSameCurrency(rule.currency, currency, 'the fee rule');
  }
}

function checkEstimate(estimate: StripeFeeEstimate, currency: string): void {
  checkBps(estimate.percentBps, 'stripeEstimate.percentBps');
  checkMinor(estimate.fixedMinor, 'stripeEstimate.fixedMinor');
  if (estimate.fixedMinor > 0) {
    checkSameCurrency(estimate.currency, currency, "Stripe's estimate");
  }
}

function checkSameCurrency(
  ruleCurrency: string | undefined,
  saleCurrency: string,
  what: string
): void {
  const code = ruleCurrency?.trim().toLowerCase();
  if (code !== saleCurrency) {
    throw new RangeError(
      `feeSplit: ${what} has a fixed part or minimum in ${
        code ?? 'no currency'
      }, not ${saleCurrency}`
    );
  }
}

function checkMinor(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(
      `feeSplit: ${name} must be a whole number of minor units, 0 or more (got ${value})`
    );
  }
}

function checkBps(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0 || value > BPS_PER_WHOLE) {
    throw new RangeError(
      `feeSplit: ${name} must be whole basis points from 0 to ${BPS_PER_WHOLE} (got ${value})`
    );
  }
}

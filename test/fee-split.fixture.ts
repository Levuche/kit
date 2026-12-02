/**
 * The golden fixture for `feeSplit`: what Buildbase's Money preview shows at
 * $1, $5, $10, $50, $100 and $500, which `feeSplit` must reproduce to the
 * cent.
 *
 * PLACEHOLDER VALUES. The fee rule, Stripe's estimate and every row below are
 * made-up stand-ins, deliberately not any proposed fee, not the owner's
 * decision and not read from Buildbase. They only check the arithmetic and rounding.
 *
 * TODO(owner): replace the rule, the estimate and the rows with the real
 * values from the Money preview in the Buildbase dev console (owner present),
 * including its rounding, and remove this PLACEHOLDER note. Buildbase's
 * preview shows $5 to $500; the $1 row is worked out by hand from the same
 * rule. Every figure must then still match.
 */
import type { FeeRule, StripeFeeEstimate } from '../src';

/** PLACEHOLDER: not the owner's fee. */
export const PLACEHOLDER_RULE: FeeRule = {
  percentBps: 400,
  fixedMinor: 0,
  minimumMinor: 0,
  rounding: 'half-up',
};

/** PLACEHOLDER: an example US card estimate, not a quote. */
export const PLACEHOLDER_STRIPE: StripeFeeEstimate = {
  percentBps: 290,
  fixedMinor: 30,
  currency: 'usd',
  rounding: 'half-up',
};

/** PLACEHOLDER rows, in cents: [buyer pays, fee, Stripe about, you get]. */
export const PLACEHOLDER_ROWS: ReadonlyArray<
  readonly [number, number, number, number]
> = [
  [100, 4, 33, 63],
  [500, 20, 45, 435],
  [1000, 40, 59, 901],
  [5000, 200, 175, 4625],
  [10000, 400, 320, 9280],
  [50000, 2000, 1480, 46520],
];

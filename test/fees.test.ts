import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  FEE_SPLIT_LABELS,
  feeRuleFor,
  feeShare,
  feeSplit,
  formatPercent,
  NO_FEE,
  type FeeRounding,
  type FeeRule,
  type StripeFeeEstimate,
} from '../src';
import {
  PLACEHOLDER_ROWS,
  PLACEHOLDER_RULE,
  PLACEHOLDER_STRIPE,
} from './fee-split.fixture';

// Every rule in this file is made up for the test, not a fee anyone charges.
const NO_STRIPE: StripeFeeEstimate = { percentBps: 0, fixedMinor: 0 };

describe('feeSplit golden fixture (placeholder values)', () => {
  it.each(PLACEHOLDER_ROWS)(
    'reproduces %i cents to the cent',
    (buyerPays, fee, stripeFee, creatorGets) => {
      expect(
        feeSplit(buyerPays, 'usd', PLACEHOLDER_RULE, PLACEHOLDER_STRIPE)
      ).toEqual({
        currency: 'usd',
        free: false,
        buyerPays,
        fee,
        stripeFee,
        creatorGets,
      });
    }
  );
});

describe('feeSplit', () => {
  it('adds up and stays in whole minor units', () => {
    for (let amount = 1; amount <= 5000; amount += 7) {
      const split = feeSplit(
        amount,
        'usd',
        PLACEHOLDER_RULE,
        PLACEHOLDER_STRIPE
      );
      expect(split.fee + split.stripeFee + split.creatorGets).toBe(amount);
      for (const value of [split.fee, split.stripeFee, split.creatorGets]) {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('handles a $1 sale', () => {
    expect(
      feeSplit(100, 'USD', PLACEHOLDER_RULE, PLACEHOLDER_STRIPE)
    ).toMatchObject({ currency: 'usd', buyerPays: 100, free: false });
  });

  it('takes no fee on a free claim', () => {
    const rule: FeeRule = {
      percentBps: 1000,
      fixedMinor: 25,
      minimumMinor: 50,
      currency: 'usd',
    };
    expect(feeSplit(0, 'usd', rule, PLACEHOLDER_STRIPE)).toEqual({
      currency: 'usd',
      free: true,
      buyerPays: 0,
      fee: 0,
      stripeFee: 0,
      creatorGets: 0,
    });
  });

  it('adds a fixed part given in the rule', () => {
    const rule: FeeRule = {
      percentBps: 1000,
      fixedMinor: 25,
      minimumMinor: 0,
      currency: 'usd',
    };
    expect(feeSplit(1000, 'usd', rule, NO_STRIPE)).toMatchObject({
      fee: 125,
      creatorGets: 875,
    });
  });

  it('raises the fee to a minimum given in the rule', () => {
    const rule: FeeRule = {
      percentBps: 1000,
      fixedMinor: 0,
      minimumMinor: 40,
      currency: 'usd',
    };
    expect(feeSplit(200, 'usd', rule, NO_STRIPE).fee).toBe(40);
    expect(feeSplit(1000, 'usd', rule, NO_STRIPE).fee).toBe(100);
  });

  it('never goes negative when the fees are more than the sale', () => {
    const rule: FeeRule = {
      percentBps: 0,
      fixedMinor: 0,
      minimumMinor: 80,
      currency: 'usd',
    };
    const stripe: StripeFeeEstimate = {
      percentBps: 0,
      fixedMinor: 60,
      currency: 'usd',
    };
    expect(feeSplit(50, 'usd', rule, stripe)).toMatchObject({
      buyerPays: 50,
      fee: 50,
      stripeFee: 0,
      creatorGets: 0,
    });
    expect(feeSplit(100, 'usd', rule, stripe)).toMatchObject({
      fee: 80,
      stripeFee: 20,
      creatorGets: 0,
    });
  });

  it('works in a currency with zero decimals', () => {
    const rule: FeeRule = {
      percentBps: 1000,
      fixedMinor: 10,
      minimumMinor: 0,
      currency: 'jpy',
    };
    expect(feeSplit(1234, 'JPY', rule, NO_STRIPE)).toEqual({
      currency: 'jpy',
      free: false,
      buyerPays: 1234,
      fee: 133,
      stripeFee: 0,
      creatorGets: 1101,
    });
  });

  it('needs no currency on a percentage-only rule', () => {
    const rule: FeeRule = { percentBps: 1000, fixedMinor: 0, minimumMinor: 0 };
    expect(feeSplit(1000, 'eur', rule, NO_STRIPE).fee).toBe(100);
  });

  it('refuses a fixed part or minimum in another currency', () => {
    const rule: FeeRule = {
      percentBps: 0,
      fixedMinor: 30,
      minimumMinor: 0,
      currency: 'usd',
    };
    expect(() => feeSplit(1000, 'jpy', rule, NO_STRIPE)).toThrow(RangeError);
    expect(() => feeSplit(1000, 'jpy', NO_FEE, PLACEHOLDER_STRIPE)).toThrow(
      RangeError
    );
    expect(() =>
      feeSplit(1000, 'usd', { ...rule, currency: undefined }, NO_STRIPE)
    ).toThrow(RangeError);
  });

  it('rounds the percentage part as the rule says', () => {
    // 10% of 125 is 12.5; 10% of 135 is 13.5; 10% of 121 is 12.1.
    const rule = (rounding: FeeRule['rounding']): FeeRule => ({
      percentBps: 1000,
      fixedMinor: 0,
      minimumMinor: 0,
      rounding,
    });
    const fee = (amount: number, rounding: FeeRule['rounding']) =>
      feeSplit(amount, 'usd', rule(rounding), NO_STRIPE).fee;
    expect(fee(125, undefined)).toBe(13);
    expect(fee(125, 'half-up')).toBe(13);
    expect(fee(125, 'half-even')).toBe(12);
    expect(fee(135, 'half-even')).toBe(14);
    expect(fee(121, 'half-up')).toBe(12);
    expect(fee(129, 'down')).toBe(12);
    expect(fee(121, 'up')).toBe(13);
    expect(fee(120, 'up')).toBe(12);
  });

  it('stays exact on large amounts', () => {
    const rule: FeeRule = { percentBps: 333, fixedMinor: 0, minimumMinor: 0 };
    const amount = Number.MAX_SAFE_INTEGER;
    const split = feeSplit(amount, 'usd', rule, NO_STRIPE);
    expect(BigInt(split.fee)).toBe((BigInt(amount) * 333n + 5000n) / 10000n);
    expect(split.fee + split.creatorGets).toBe(amount);
  });

  it('takes no fee under NO_FEE', () => {
    expect(feeSplit(1000, 'usd', NO_FEE, NO_STRIPE)).toMatchObject({
      fee: 0,
      creatorGets: 1000,
    });
  });

  it('refuses amounts and rules that would make up a number', () => {
    const bad: number[] = [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY];
    for (const amount of bad) {
      expect(() => feeSplit(amount, 'usd', NO_FEE, NO_STRIPE)).toThrow(
        RangeError
      );
    }
    expect(() => feeSplit(100, 'dollars', NO_FEE, NO_STRIPE)).toThrow(
      RangeError
    );
    expect(() =>
      feeSplit(100, 'usd', { ...NO_FEE, percentBps: 12.5 }, NO_STRIPE)
    ).toThrow(RangeError);
    expect(() =>
      feeSplit(100, 'usd', { ...NO_FEE, percentBps: 10001 }, NO_STRIPE)
    ).toThrow(RangeError);
    expect(() =>
      feeSplit(100, 'usd', NO_FEE, { ...NO_STRIPE, fixedMinor: -1 })
    ).toThrow(RangeError);
    expect(() =>
      feeSplit(
        100,
        'usd',
        {
          ...NO_FEE,
          rounding: 'sideways' as unknown as FeeRounding,
        },
        NO_STRIPE
      )
    ).toThrow(RangeError);
  });
});

describe('feeRuleFor', () => {
  const standard: FeeRule = { percentBps: 100, fixedMinor: 0, minimumMinor: 0 };
  const downloads: FeeRule = {
    percentBps: 200,
    fixedMinor: 0,
    minimumMinor: 0,
  };

  it('gives the one rule to every type today', () => {
    expect(feeRuleFor('downloads', { default: standard })).toBe(standard);
  });

  it('gives a type its own rule when there is one', () => {
    const rules = { default: standard, types: { downloads } };
    expect(feeRuleFor('downloads', rules)).toBe(downloads);
    expect(feeRuleFor('tips', rules)).toBe(standard);
  });

  it('ignores names from the object prototype', () => {
    const rules = { default: standard, types: { downloads } };
    expect(feeRuleFor('toString', rules)).toBe(standard);
    expect(feeRuleFor('__proto__', rules)).toBe(standard);
  });
});

describe('feeShare', () => {
  it('turns basis points into a share for formatPercent', () => {
    expect(formatPercent(feeShare({ percentBps: 250 }))).toBe('2.5%');
  });
});

describe('FEE_SPLIT_LABELS', () => {
  it('has the four lines in order', () => {
    expect(Object.values(FEE_SPLIT_LABELS)).toEqual([
      'Buyer pays',
      'Levuche fee',
      "Stripe's card fee, about",
      'You get about',
    ]);
  });
});

describe('src/fees.ts', () => {
  it('holds no fee or price number', () => {
    const source = readFileSync(
      new URL('../src/fees.ts', import.meta.url),
      'utf8'
    )
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    const numbers = source.match(/\b\d[\d_]*n?\b/g) ?? [];
    const allowed = new Set(['0', '0n', '1n', '2n', '10_000']);
    expect(numbers.filter((n) => !allowed.has(n))).toEqual([]);
  });
});

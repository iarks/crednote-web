import { lineAmountPaise, subtotalPaise, isInterState } from './calc';
import type { LineItem, Party } from './types';

function makeItem(over: Partial<LineItem>): LineItem {
  return { description: '', hsn: '', gstRatePct: 0, qty: 0, unit: '', ratePaise: 0, discountPct: 0, ...over };
}

function makeParty(stateCode: string): Party {
  return { name: '', address: [], gstin: '', state: '', stateCode };
}

describe('lineAmountPaise', () => {
  it('multiplies quantity by rate', () => {
    expect(lineAmountPaise(makeItem({ qty: 2, ratePaise: 10000 }))).toBe(20000);
  });

  it('applies a percentage discount', () => {
    expect(lineAmountPaise(makeItem({ qty: 1, ratePaise: 10000, discountPct: 10 }))).toBe(9000);
  });
});

describe('subtotalPaise', () => {
  it('sums line amounts', () => {
    const a = makeItem({ qty: 2, ratePaise: 10000 });
    const b = makeItem({ qty: 1, ratePaise: 10000, discountPct: 10 });
    expect(subtotalPaise([a, b])).toBe(29000);
  });

  it('is zero for no items', () => {
    expect(subtotalPaise([])).toBe(0);
  });
});

describe('isInterState', () => {
  it('is false when seller and buyer share a state code', () => {
    expect(isInterState(makeParty('27'), makeParty('27'))).toBe(false);
  });

  it('is true when state codes differ', () => {
    expect(isInterState(makeParty('27'), makeParty('29'))).toBe(true);
  });

  it('ignores surrounding whitespace', () => {
    expect(isInterState(makeParty(' 27 '), makeParty('27'))).toBe(false);
  });
});

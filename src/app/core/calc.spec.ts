import { lineAmountPaise, subtotalPaise } from './calc';
import type { LineItem } from './types';

function makeItem(over: Partial<LineItem>): LineItem {
  return { description: '', hsn: '', gstRatePct: 0, qty: 0, unit: '', ratePaise: 0, discountPct: 0, ...over };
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

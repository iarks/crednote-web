import { lineAmountPaise, subtotalPaise, isInterState, buildTaxLines, buildHsnSummary, computeTotals } from './calc';
import type { LineItem, Party, CreditNote } from './types';
import type { Paise } from './money';

function makeItem(over: Partial<LineItem>): LineItem {
  return { description: '', hsn: '', gstRatePct: 0, qty: 0, unit: '', ratePaise: 0, discountPct: 0, ...over };
}

function makeParty(stateCode: string): Party {
  return { name: '', address: '', gstin: '', state: '', stateCode };
}

function makeNote(items: LineItem[], buyerStateCode = '27'): CreditNote {
  return {
    meta: {
      number: '', date: '', reason: '', originalInvoiceNo: '', originalInvoiceDate: '',
      deliveryNote: '', modeOfPayment: '', suppliersRef: '', otherRef: '',
      buyerOrderNo: '', buyerOrderDate: '', dispatchDocNo: '', deliveryNoteDate: '',
      dispatchThrough: '', destination: '', termsOfDelivery: '', declaration: '',
    },
    seller: makeParty('27'),
    buyer: makeParty(buyerStateCode),
    items,
  };
}

const words = (p: Paise): string => `#${p}`;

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

describe('buildTaxLines', () => {
  it('splits CGST and SGST equally for intra-state supply', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    const lines = buildTaxLines(items, false);
    expect(lines).toHaveLength(1);
    expect(lines[0].taxablePaise).toBe(20000);
    expect(lines[0].cgstPaise).toBe(1800);
    expect(lines[0].sgstPaise).toBe(1800);
    expect(lines[0].igstPaise).toBe(0);
  });

  it('uses a single IGST figure for inter-state supply', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    const lines = buildTaxLines(items, true);
    expect(lines).toHaveLength(1);
    expect(lines[0].igstPaise).toBe(3600);
    expect(lines[0].cgstPaise).toBe(0);
    expect(lines[0].sgstPaise).toBe(0);
  });

  it('returns one line per distinct GST rate', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 5, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1002', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    expect(buildTaxLines(items, false)).toHaveLength(2);
  });
});

describe('buildHsnSummary', () => {
  it('returns a row per distinct HSN and rate', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 5, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1002', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    expect(buildHsnSummary(items, false)).toHaveLength(2);
  });

  it('merges items that share an HSN and rate', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    const rows = buildHsnSummary(items, false);
    expect(rows).toHaveLength(1);
    expect(rows[0].taxablePaise).toBe(20000);
    expect(rows[0].totalTaxPaise).toBe(3600);
  });
});

describe('computeTotals', () => {
  it('adds tax to subtotal with no rounding needed', () => {
    const note = makeNote([makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 100000 })]);
    const totals = computeTotals(note, words);
    expect(totals.subtotalPaise).toBe(100000);
    expect(totals.totalTaxPaise).toBe(18000);
    expect(totals.grossTotalPaise).toBe(118000);
    expect(totals.roundOffPaise).toBe(0);
  });

  it('rounds the gross to whole rupees and records the round-off', () => {
    const note = makeNote([makeItem({ hsn: '1001', gstRatePct: 0, qty: 1, ratePaise: 123456 })]);
    const totals = computeTotals(note, words);
    expect(totals.grossTotalPaise).toBe(123500);
    expect(totals.roundOffPaise).toBe(44);
  });

  it('fills the amount in words from the injected formatter', () => {
    const note = makeNote([makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 100000 })]);
    expect(computeTotals(note, words).grossInWords).toBe('#118000');
  });
});

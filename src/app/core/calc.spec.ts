import { lineAmountPaise, subtotalPaise, buildTaxLines, buildHsnSummary, computeTotals } from './calc';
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

describe('buildTaxLines', () => {
  it('splits CGST and SGST equally', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    const lines = buildTaxLines(items);
    expect(lines).toHaveLength(1);
    expect(lines[0].taxablePaise).toBe(20000);
    expect(lines[0].cgstPaise).toBe(1800);
    expect(lines[0].sgstPaise).toBe(1800);
  });

  it('returns one line per distinct GST rate', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 5, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1002', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    expect(buildTaxLines(items)).toHaveLength(2);
  });
});

describe('buildHsnSummary', () => {
  it('returns a row per distinct HSN and rate', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 5, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1002', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    expect(buildHsnSummary(items)).toHaveLength(2);
  });

  it('merges items that share an HSN and rate', () => {
    const items = [
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1001', gstRatePct: 18, qty: 1, ratePaise: 10000 }),
    ];
    const rows = buildHsnSummary(items);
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

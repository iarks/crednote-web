import { lineAmountPaise, subtotalPaise, buildHsnSummary, computeTotals } from './calc';
import type { LineItem, HsnRate, CreditNote } from './types';
import type { Paise } from './money';

function makeItem(over: Partial<LineItem>): LineItem {
  return { description: '', hsn: '', qty: 0, unit: '', ratePaise: 0, discountPct: 0, ...over };
}

function makeNote(over: Partial<CreditNote>): CreditNote {
  return {
    meta: {
      number: '', date: '', reason: '', originalInvoiceNo: '', originalInvoiceDate: '',
      deliveryNote: '', modeOfPayment: '', suppliersRef: '', otherRef: '',
      buyerOrderNo: '', buyerOrderDate: '', dispatchDocNo: '', deliveryNoteDate: '',
      dispatchThrough: '', destination: '', termsOfDelivery: '', declaration: '', footerNote: '',
    },
    seller: { name: '', address: '', gstin: '', state: '', stateCode: '' },
    buyer: { name: '', address: '', gstin: '', state: '', stateCode: '' },
    items: [],
    hsnRates: [],
    roundOffPaise: null,
    grossInWordsOverride: '',
    ...over,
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

describe('buildHsnSummary', () => {
  it('applies the per-HSN CGST and SGST rates', () => {
    const items = [makeItem({ hsn: '1001', qty: 1, ratePaise: 10000 })];
    const rates: HsnRate[] = [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }];
    const rows = buildHsnSummary(items, rates);
    expect(rows).toHaveLength(1);
    expect(rows[0].taxablePaise).toBe(10000);
    expect(rows[0].cgstPaise).toBe(900);
    expect(rows[0].sgstPaise).toBe(900);
    expect(rows[0].totalTaxPaise).toBe(1800);
  });

  it('supports different CGST and SGST rates', () => {
    const items = [makeItem({ hsn: '1001', qty: 1, ratePaise: 10000 })];
    const rates: HsnRate[] = [{ hsn: '1001', cgstRatePct: 6, sgstRatePct: 12 }];
    const rows = buildHsnSummary(items, rates);
    expect(rows[0].cgstPaise).toBe(600);
    expect(rows[0].sgstPaise).toBe(1200);
  });

  it('groups items by HSN and treats an unrated HSN as zero tax', () => {
    const items = [
      makeItem({ hsn: '1001', qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '1001', qty: 1, ratePaise: 10000 }),
      makeItem({ hsn: '2002', qty: 1, ratePaise: 10000 }),
    ];
    const rates: HsnRate[] = [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }];
    const rows = buildHsnSummary(items, rates);
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.hsn === '1001')?.taxablePaise).toBe(20000);
    expect(rows.find((r) => r.hsn === '2002')?.cgstPaise).toBe(0);
  });
});

describe('computeTotals', () => {
  it('sums CGST and SGST and rounds the gross automatically', () => {
    const note = makeNote({
      items: [makeItem({ hsn: '1001', qty: 1, ratePaise: 100000 })],
      hsnRates: [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }],
    });
    const totals = computeTotals(note, words);
    expect(totals.subtotalPaise).toBe(100000);
    expect(totals.cgstPaise).toBe(9000);
    expect(totals.sgstPaise).toBe(9000);
    expect(totals.roundOffPaise).toBe(0);
    expect(totals.grossTotalPaise).toBe(118000);
  });

  it('auto-rounds the gross to whole rupees', () => {
    const note = makeNote({ items: [makeItem({ hsn: '1001', qty: 1, ratePaise: 123456 })] });
    const totals = computeTotals(note, words);
    expect(totals.grossTotalPaise).toBe(123500);
    expect(totals.roundOffPaise).toBe(44);
  });

  it('uses an explicit round-off override when provided', () => {
    const note = makeNote({
      items: [makeItem({ hsn: '1001', qty: 1, ratePaise: 100000 })],
      hsnRates: [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }],
      roundOffPaise: -50,
    });
    const totals = computeTotals(note, words);
    expect(totals.roundOffPaise).toBe(-50);
    expect(totals.grossTotalPaise).toBe(117950);
  });

  it('fills the amount in words from the injected formatter', () => {
    const note = makeNote({
      items: [makeItem({ hsn: '1001', qty: 1, ratePaise: 100000 })],
      hsnRates: [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }],
    });
    expect(computeTotals(note, words).grossInWords).toBe('#118000');
  });

  it('uses an explicit amount-in-words override when provided', () => {
    const note = makeNote({
      items: [makeItem({ hsn: '1001', qty: 1, ratePaise: 100000 })],
      grossInWordsOverride: 'One Lakh Eighteen Thousand Rupees Only',
    });
    expect(computeTotals(note, words).grossInWords).toBe('One Lakh Eighteen Thousand Rupees Only');
  });
});

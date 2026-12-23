import { toCreditNote, emptyEditableNote, emptyEditableItem, reconcileHsnRates } from './editable';
import type { EditableHsnRate } from './editable';

describe('toCreditNote', () => {
  it('converts an item rate from rupees to paise', () => {
    const note = emptyEditableNote();
    note.items[0].rate = 100;
    expect(toCreditNote(note).items[0].ratePaise).toBe(10000);
  });

  it('treats a null numeric field as zero', () => {
    const note = emptyEditableNote();
    note.items[0].rate = null;
    note.items[0].qty = null;
    expect(toCreditNote(note).items[0].ratePaise).toBe(0);
    expect(toCreditNote(note).items[0].qty).toBe(0);
  });

  it('maps HSN rates, defaulting nulls to zero', () => {
    const note = emptyEditableNote();
    note.hsnRates = [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: null }];
    const mapped = toCreditNote(note).hsnRates[0];
    expect(mapped.cgstRatePct).toBe(9);
    expect(mapped.sgstRatePct).toBe(0);
  });

  it('leaves round-off null when not overridden', () => {
    expect(toCreditNote(emptyEditableNote()).roundOffPaise).toBeNull();
  });

  it('converts a round-off override from rupees to paise', () => {
    const note = emptyEditableNote();
    note.roundOffOverride = -0.5;
    expect(toCreditNote(note).roundOffPaise).toBe(-50);
  });
});

describe('emptyEditableNote', () => {
  it('starts with a single blank line item', () => {
    expect(emptyEditableNote().items).toHaveLength(1);
  });
});

describe('reconcileHsnRates', () => {
  const item = (hsn: string) => ({ ...emptyEditableItem(), hsn });
  const rate = (hsn: string, cgst: number | null, sgst: number | null): EditableHsnRate => ({
    hsn, cgstRatePct: cgst, sgstRatePct: sgst,
  });

  it('adds a blank row for each distinct HSN used in items', () => {
    const result = reconcileHsnRates([item('1001'), item('1001'), item('2002')], []);
    expect(result.map((r) => r.hsn).sort()).toEqual(['1001', '2002']);
    expect(result[0].cgstRatePct).toBeNull();
  });

  it('keeps a row the user has filled even if its HSN is no longer used', () => {
    const result = reconcileHsnRates([item('2002')], [rate('1001', 9, 9)]);
    expect(result.find((r) => r.hsn === '1001')).toBeDefined();
    expect(result.find((r) => r.hsn === '2002')).toBeDefined();
  });

  it('drops an untouched row whose HSN is no longer used', () => {
    const result = reconcileHsnRates([item('2002')], [rate('1001', null, null)]);
    expect(result.find((r) => r.hsn === '1001')).toBeUndefined();
  });

  it('ignores blank item HSNs', () => {
    expect(reconcileHsnRates([item('')], [])).toEqual([]);
  });
});

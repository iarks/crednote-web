import { toCreditNote, emptyEditableNote } from './editable';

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
    note.hsnRates[0] = { hsn: '1001', cgstRatePct: 9, sgstRatePct: null };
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

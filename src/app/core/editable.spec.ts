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
});

describe('emptyEditableNote', () => {
  it('starts with a single blank line item', () => {
    expect(emptyEditableNote().items).toHaveLength(1);
  });
});

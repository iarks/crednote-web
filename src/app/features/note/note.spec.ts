import { TestBed } from '@angular/core/testing';
import { Note } from './note';
import { DraftStore } from '../../data/draft-store';
import { SettingsStore } from '../../data/settings-store';
import type { EditableNote } from '../../core/editable';

function baseMeta() {
  return {
    number: 'CN-1', date: '2026-12-23', reason: 'Return', originalInvoiceNo: 'INV-9',
    originalInvoiceDate: '2026-12-01', deliveryNote: '', modeOfPayment: '', suppliersRef: '',
    otherRef: '', buyerOrderNo: '', buyerOrderDate: '', dispatchDocNo: '', deliveryNoteDate: '',
    dispatchThrough: '', destination: '', termsOfDelivery: '', declaration: 'Declared correct.', footerNote: 'This is a computer generated credit note.',
  };
}

function sampleNote(): EditableNote {
  return {
    meta: baseMeta(),
    seller: { name: 'Seller Co', address: 'Pune', gstin: '', state: 'Maharashtra', stateCode: '27' },
    buyer: { name: 'Buyer Co', address: 'Bengaluru', gstin: '', state: 'Karnataka', stateCode: '29' },
    items: [{ description: 'Widget', hsn: '1001', qty: 1, unit: 'nos', rate: 100, discountPct: 0 }],
    hsnRates: [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }],
    roundOffOverride: null,
    inWordsOverride: '',
  };
}

function twoHsnNote(): EditableNote {
  return {
    meta: baseMeta(),
    seller: { name: 'Seller Co', address: 'Pune', gstin: '', state: 'Maharashtra', stateCode: '27' },
    buyer: { name: 'Buyer Co', address: 'Nagpur', gstin: '', state: 'Maharashtra', stateCode: '27' },
    items: [
      { description: 'A', hsn: '1001', qty: 1, unit: 'nos', rate: 100, discountPct: 0 },
      { description: 'B', hsn: '1002', qty: 1, unit: 'nos', rate: 100, discountPct: 0 },
    ],
    hsnRates: [
      { hsn: '1001', cgstRatePct: 5, sgstRatePct: 5 },
      { hsn: '1002', cgstRatePct: 9, sgstRatePct: 9 },
    ],
    roundOffOverride: null,
    inWordsOverride: '',
  };
}

function setShowHsn(value: boolean): void {
  TestBed.inject(SettingsStore).save({ companies: [], showHsn: value });
}

describe('Note', () => {
  beforeEach(() => localStorage.clear());

  it('shows CGST and SGST rate and amount in the HSN summary', () => {
    setShowHsn(true);
    TestBed.inject(DraftStore).note.set(sampleNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const summary = (fixture.nativeElement as HTMLElement).querySelector('.hsn-summary');
    expect(summary).not.toBeNull();
    expect(summary?.querySelector('.hsn-cgst-rate')?.textContent).toContain('9');
    expect(summary?.querySelector('.hsn-cgst')?.textContent).toContain('9.00');
    expect(summary?.querySelector('.hsn-sgst-rate')?.textContent).toContain('9');
    expect(summary?.querySelector('.hsn-sgst')?.textContent).toContain('9.00');
  });

  it('shows aggregate CGST and SGST in the totals block', () => {
    setShowHsn(true);
    TestBed.inject(DraftStore).note.set(sampleNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const totals = (fixture.nativeElement as HTMLElement).querySelector('.items tfoot');
    expect(totals?.textContent).toContain('CGST');
    expect(totals?.textContent).toContain('SGST');
  });

  it('hides the HSN summary when the toggle is off', () => {
    setShowHsn(false);
    TestBed.inject(DraftStore).note.set(sampleNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.hsn-summary')).toBeNull();
  });

  it('shows a totals row summing the HSN summary', () => {
    setShowHsn(true);
    TestBed.inject(DraftStore).note.set(twoHsnNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const totalRow = (fixture.nativeElement as HTMLElement).querySelector('.hsn-total-row');
    expect(totalRow).not.toBeNull();
    expect(totalRow?.textContent).toContain('200.00');
    expect(totalRow?.textContent).toContain('28.00');
  });

  it('renders the invoice details section', () => {
    setShowHsn(true);
    const note = sampleNote();
    note.meta.modeOfPayment = 'NEFT';
    note.meta.deliveryNote = 'DN-55';
    TestBed.inject(DraftStore).note.set(note);
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Mode of Payment');
    expect(text).toContain('NEFT');
    expect(text).toContain('DN-55');
  });

  it('renders a custom footer note', () => {
    setShowHsn(true);
    const note = sampleNote();
    note.meta.footerNote = 'This is a computer generated credit invoice.';
    TestBed.inject(DraftStore).note.set(note);
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('computer generated credit invoice');
  });

  it('renders the seller and buyer names', () => {
    setShowHsn(true);
    TestBed.inject(DraftStore).note.set(sampleNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Seller Co');
    expect(text).toContain('Buyer Co');
  });
});

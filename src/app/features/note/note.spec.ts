import { TestBed } from '@angular/core/testing';
import { Note } from './note';
import { NoteState } from '../../data/note-state';
import { SettingsStore } from '../../data/settings-store';
import { emptyParty } from '../../core/editable';
import type { CreditNote } from '../../core/types';

function interStateNote(): CreditNote {
  return {
    meta: {
      number: 'CN-1', date: '2026-12-23', reason: 'Return', originalInvoiceNo: 'INV-9',
      originalInvoiceDate: '2026-12-01', buyerOrderNo: '', buyerOrderDate: '', termsOfDelivery: '',
      declaration: 'Declared correct.',
    },
    seller: { name: 'Seller Co', address: 'Pune', gstin: '', state: 'Maharashtra', stateCode: '27' },
    buyer: { name: 'Buyer Co', address: 'Bengaluru', gstin: '', state: 'Karnataka', stateCode: '29' },
    items: [
      { description: 'Widget', hsn: '1001', gstRatePct: 18, qty: 1, unit: 'nos', ratePaise: 10000, discountPct: 0 },
    ],
  };
}

function mixedSlabIntraNote(): CreditNote {
  return {
    meta: {
      number: 'CN-2', date: '2026-12-23', reason: 'Return', originalInvoiceNo: 'INV-1',
      originalInvoiceDate: '2026-12-01', buyerOrderNo: '', buyerOrderDate: '', termsOfDelivery: '',
      declaration: 'Declared correct.',
    },
    seller: { name: 'Seller Co', address: 'Pune', gstin: '', state: 'Maharashtra', stateCode: '27' },
    buyer: { name: 'Buyer Co', address: 'Nagpur', gstin: '', state: 'Maharashtra', stateCode: '27' },
    items: [
      { description: 'A', hsn: '1001', gstRatePct: 5, qty: 1, unit: 'nos', ratePaise: 10000, discountPct: 0 },
      { description: 'B', hsn: '1002', gstRatePct: 18, qty: 1, unit: 'nos', ratePaise: 10000, discountPct: 0 },
    ],
  };
}

function setShowHsn(value: boolean): void {
  TestBed.inject(SettingsStore).save({ company: emptyParty(), autofillCompany: false, showHsn: value });
}

describe('Note', () => {
  beforeEach(() => localStorage.clear());

  it('shows a single IGST figure for an inter-state note', () => {
    setShowHsn(true);
    TestBed.inject(NoteState).note.set(interStateNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const summary = (fixture.nativeElement as HTMLElement).querySelector('.hsn-summary');
    expect(summary).not.toBeNull();
    expect(summary?.querySelector('.hsn-igst')?.textContent).toContain('18.00');
    expect(summary?.querySelector('.hsn-cgst')?.textContent).toContain('0.00');
  });

  it('hides the HSN summary when the toggle is off', () => {
    setShowHsn(false);
    TestBed.inject(NoteState).note.set(interStateNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.hsn-summary')).toBeNull();
  });

  it('breaks out the tax block per rate slab', () => {
    setShowHsn(false);
    TestBed.inject(NoteState).note.set(mixedSlabIntraNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('CGST @ 2.5%');
    expect(text).toContain('CGST @ 9%');
  });

  it('renders the seller and buyer names', () => {
    setShowHsn(true);
    TestBed.inject(NoteState).note.set(interStateNote());
    const fixture = TestBed.createComponent(Note);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Seller Co');
    expect(text).toContain('Buyer Co');
  });
});

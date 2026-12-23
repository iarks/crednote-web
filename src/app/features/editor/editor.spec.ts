import { TestBed } from '@angular/core/testing';
import { Editor } from './editor';
import { paiseToRupeeString } from '../../core/money';
import { emptyEditableItem } from '../../core/editable';
import { SettingsStore } from '../../data/settings-store';
import { EditorUiStore } from '../../data/editor-ui-store';

describe('Editor', () => {
  beforeEach(() => localStorage.clear());

  it('remembers a collapsed section across editor recreation', () => {
    TestBed.inject(EditorUiStore).setOpen('buyer', false);
    const fixture = TestBed.createComponent(Editor);
    fixture.detectChanges();
    const sections = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('details.section'));
    const buyer = sections.find((d) => d.querySelector('summary')?.textContent?.includes('Buyer'));
    expect((buyer as HTMLDetailsElement).open).toBe(false);
  });

  it('fills the buyer from a saved company', () => {
    TestBed.inject(SettingsStore).save({
      companies: [{ name: 'Saved Co', address: 'Pune', gstin: 'G', state: 'MH', stateCode: '27' }],
      showHsn: true,
    });
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    const event = { target: { value: '0' } } as unknown as Event;
    component.fillFrom('buyer', event);
    expect(component.model().buyer.name).toBe('Saved Co');
    expect(component.model().buyer.stateCode).toBe('27');
  });

  it('computes the gross total from items and HSN rates', () => {
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    component.model.set({
      meta: component.model().meta,
      seller: component.model().seller,
      buyer: component.model().buyer,
      items: [
        { ...emptyEditableItem(), description: 'A', hsn: '1001', qty: 1, rate: 100 },
        { ...emptyEditableItem(), description: 'B', hsn: '1001', qty: 1, rate: 100 },
      ],
      hsnRates: [{ hsn: '1001', cgstRatePct: 9, sgstRatePct: 9 }],
      roundOffOverride: null,
      inWordsOverride: '',
    });
    expect(component.totals().grossTotalPaise).toBe(23600);
    expect(component.grossTotalText()).toBe(paiseToRupeeString(23600));
  });

  it('keeps the draft when the editor is recreated (navigation away and back)', () => {
    const first = TestBed.createComponent(Editor);
    first.componentInstance.addItem();
    const expected = first.componentInstance.model().items.length;
    first.destroy();

    const second = TestBed.createComponent(Editor);
    expect(second.componentInstance.model().items.length).toBe(expected);
  });

  it('auto-adds an HSN rate row for each HSN used in items', () => {
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    component.model.update((note) => ({
      ...note,
      items: [{ ...emptyEditableItem(), hsn: '1001' }],
    }));
    fixture.detectChanges();
    expect(component.model().hsnRates.some((rate) => rate.hsn === '1001')).toBe(true);
  });

  it('writes a typed CGST rate from the HSN rate input into the model', async () => {
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    component.model.update((note) => ({ ...note, items: [{ ...emptyEditableItem(), hsn: '1001' }] }));
    fixture.detectChanges();
    await fixture.whenStable();

    const labels = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('label'));
    const cgstLabel = labels.find((l) => l.textContent?.includes('CGST %'));
    const cgstInput = cgstLabel?.querySelector('input') as HTMLInputElement;
    cgstInput.value = '9';
    cgstInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.model().hsnRates.find((rate) => rate.hsn === '1001')?.cgstRatePct).toBe(9);
  });

  it('resets the draft to a blank note after confirmation', () => {
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    component.model.update((note) => ({
      ...note,
      buyer: { ...note.buyer, name: 'Someone' },
      items: [{ ...emptyEditableItem() }, { ...emptyEditableItem() }],
    }));

    const originalConfirm = window.confirm;
    window.confirm = () => true;
    component.reset();
    window.confirm = originalConfirm;

    expect(component.model().buyer.name).toBe('');
    expect(component.model().items).toHaveLength(1);
  });

  it('adds and removes line items', () => {
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    const start = component.model().items.length;
    component.addItem();
    expect(component.model().items.length).toBe(start + 1);
    component.removeItem(0);
    expect(component.model().items.length).toBe(start);
  });
});

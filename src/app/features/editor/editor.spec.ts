import { TestBed } from '@angular/core/testing';
import { Editor } from './editor';
import { paiseToRupeeString } from '../../core/money';
import { emptyEditableItem } from '../../core/editable';

describe('Editor', () => {
  beforeEach(() => localStorage.clear());

  it('computes the gross total from the line items', () => {
    const fixture = TestBed.createComponent(Editor);
    const component = fixture.componentInstance;
    component.model.set({
      meta: component.model().meta,
      seller: { name: '', address: '', gstin: '', state: '', stateCode: '27' },
      buyer: { name: '', address: '', gstin: '', state: '', stateCode: '27' },
      items: [
        { ...emptyEditableItem(), description: 'A', hsn: '1001', gstRatePct: 18, qty: 1, rate: 100 },
        { ...emptyEditableItem(), description: 'B', hsn: '1001', gstRatePct: 18, qty: 1, rate: 100 },
      ],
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

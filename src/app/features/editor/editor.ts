import { Component, computed, inject } from '@angular/core';
import { applyEach, form, FormField, required } from '@angular/forms/signals';
import { computeTotals } from '../../core/calc';
import { rupeesInWords } from '../../core/number-to-words';
import { paiseToRupeeString } from '../../core/money';
import type { Totals } from '../../core/types';
import { emptyEditableItem, emptyEditableHsnRate, toCreditNote } from '../../core/editable';
import { DraftStore } from '../../data/draft-store';

@Component({
  selector: 'app-editor',
  imports: [FormField],
  templateUrl: './editor.html',
})
export class Editor {
  private readonly draft = inject(DraftStore);

  readonly model = this.draft.note;

  readonly editForm = form(this.model, (path) => {
    required(path.meta.number, { message: 'Credit note number is required' });
    applyEach(path.items, (item) => {
      required(item.description, { message: 'Description is required' });
    });
  });

  readonly creditNote = computed(() => toCreditNote(this.model()));
  readonly totals = computed<Totals>(() => computeTotals(this.creditNote(), rupeesInWords));
  readonly grossTotalText = computed(() => paiseToRupeeString(this.totals().grossTotalPaise));

  addItem(): void {
    this.model.update((note) => ({ ...note, items: [...note.items, emptyEditableItem()] }));
  }

  removeItem(index: number): void {
    this.model.update((note) => ({ ...note, items: note.items.filter((_, i) => i !== index) }));
  }

  addHsnRate(): void {
    this.model.update((note) => ({ ...note, hsnRates: [...note.hsnRates, emptyEditableHsnRate()] }));
  }

  removeHsnRate(index: number): void {
    this.model.update((note) => ({ ...note, hsnRates: note.hsnRates.filter((_, i) => i !== index) }));
  }
}

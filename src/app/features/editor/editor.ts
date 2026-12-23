import { Component, computed, effect, inject } from '@angular/core';
import { applyEach, form, FormField, required } from '@angular/forms/signals';
import { computeTotals } from '../../core/calc';
import { rupeesInWords } from '../../core/number-to-words';
import { paiseToRupeeString } from '../../core/money';
import type { Totals } from '../../core/types';
import { emptyEditableItem, emptyEditableNote, reconcileHsnRates, toCreditNote } from '../../core/editable';
import { DraftStore } from '../../data/draft-store';
import { SettingsStore } from '../../data/settings-store';
import { EditorUiStore, type SectionKey } from '../../data/editor-ui-store';

@Component({
  selector: 'app-editor',
  imports: [FormField],
  templateUrl: './editor.html',
})
export class Editor {
  private readonly draft = inject(DraftStore);
  private readonly settings = inject(SettingsStore);
  private readonly ui = inject(EditorUiStore);

  readonly model = this.draft.note;
  readonly companies = this.settings.companies;
  readonly openSections = this.ui.openSections;

  readonly editForm = form(this.model, (path) => {
    required(path.meta.number, { message: 'Credit note number is required' });
    applyEach(path.items, (item) => {
      required(item.description, { message: 'Description is required' });
    });
  });

  readonly creditNote = computed(() => toCreditNote(this.model()));
  readonly totals = computed<Totals>(() => computeTotals(this.creditNote(), rupeesInWords));
  readonly grossTotalText = computed(() => paiseToRupeeString(this.totals().grossTotalPaise));

  constructor() {
    effect(() => {
      const model = this.model();
      const reconciled = reconcileHsnRates(model.items, model.hsnRates);
      if (JSON.stringify(reconciled) !== JSON.stringify(model.hsnRates)) {
        this.model.update((note) => ({ ...note, hsnRates: reconciled }));
      }
    });
  }

  reset(): void {
    if (window.confirm('Clear this note and start fresh?')) {
      this.model.set(emptyEditableNote());
    }
  }

  toggleSection(key: SectionKey, event: Event): void {
    this.ui.setOpen(key, (event.target as HTMLDetailsElement).open);
  }

  addItem(): void {
    this.model.update((note) => ({ ...note, items: [...note.items, emptyEditableItem()] }));
  }

  removeItem(index: number): void {
    this.model.update((note) => ({ ...note, items: note.items.filter((_, i) => i !== index) }));
  }

  fillFrom(target: 'seller' | 'buyer', event: Event): void {
    const select = event.target as HTMLSelectElement;
    const company = this.companies()[Number(select.value)];
    select.value = '';
    if (!company) {
      return;
    }
    this.model.update((note) =>
      target === 'seller' ? { ...note, seller: { ...company } } : { ...note, buyer: { ...company } },
    );
  }

  removeHsnRate(index: number): void {
    this.model.update((note) => ({ ...note, hsnRates: note.hsnRates.filter((_, i) => i !== index) }));
  }
}

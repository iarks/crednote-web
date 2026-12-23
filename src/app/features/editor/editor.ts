import { Component, computed, effect, inject, signal } from '@angular/core';
import { applyEach, form, FormField, required } from '@angular/forms/signals';
import { computeTotals } from '../../core/calc';
import { rupeesInWords } from '../../core/number-to-words';
import { paiseToRupeeString } from '../../core/money';
import type { Totals } from '../../core/types';
import {
  emptyEditableItem,
  emptyEditableNote,
  toCreditNote,
  type EditableNote,
} from '../../core/editable';
import { NoteState } from '../../data/note-state';
import { SettingsStore } from '../../data/settings-store';

@Component({
  selector: 'app-editor',
  imports: [FormField],
  templateUrl: './editor.html',
})
export class Editor {
  private readonly settings = inject(SettingsStore);
  private readonly noteState = inject(NoteState);

  readonly model = signal<EditableNote>(this.initialNote());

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
    effect(() => this.noteState.note.set(this.creditNote()));
  }

  addItem(): void {
    this.model.update((note) => ({ ...note, items: [...note.items, emptyEditableItem()] }));
  }

  removeItem(index: number): void {
    this.model.update((note) => ({ ...note, items: note.items.filter((_, i) => i !== index) }));
  }

  private initialNote(): EditableNote {
    const note = emptyEditableNote();
    if (this.settings.autofillCompany()) {
      note.seller = { ...this.settings.company() };
    }
    return note;
  }
}

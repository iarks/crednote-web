import { Injectable, inject, signal } from '@angular/core';
import { emptyEditableNote, type EditableNote } from '../core/editable';
import { SettingsStore } from './settings-store';

@Injectable({ providedIn: 'root' })
export class DraftStore {
  private readonly settings = inject(SettingsStore);

  readonly note = signal<EditableNote>(this.initialNote());

  private initialNote(): EditableNote {
    const note = emptyEditableNote();
    if (this.settings.autofillCompany()) {
      note.seller = { ...this.settings.company() };
    }
    return note;
  }
}

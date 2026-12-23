import { Injectable, signal } from '@angular/core';
import { emptyEditableNote, type EditableNote } from '../core/editable';

@Injectable({ providedIn: 'root' })
export class DraftStore {
  readonly note = signal<EditableNote>(emptyEditableNote());
}

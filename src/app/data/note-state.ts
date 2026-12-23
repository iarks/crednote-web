import { Injectable, signal } from '@angular/core';
import type { CreditNote } from '../core/types';
import { toCreditNote, emptyEditableNote } from '../core/editable';

@Injectable({ providedIn: 'root' })
export class NoteState {
  readonly note = signal<CreditNote>(toCreditNote(emptyEditableNote()));
}

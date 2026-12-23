import { Component, computed, inject } from '@angular/core';
import { NoteState } from '../../data/note-state';
import { SettingsStore } from '../../data/settings-store';
import { buildHsnSummary, computeTotals, isInterState, lineAmountPaise } from '../../core/calc';
import { rupeesInWords } from '../../core/number-to-words';
import { paiseToRupeeString, type Paise } from '../../core/money';
import type { HsnSummaryRow, LineItem, Totals } from '../../core/types';

@Component({
  selector: 'app-note',
  templateUrl: './note.html',
  styleUrl: './note.css',
})
export class Note {
  private readonly noteState = inject(NoteState);
  private readonly settings = inject(SettingsStore);

  readonly note = this.noteState.note;
  readonly showHsn = this.settings.showHsn;
  readonly totals = computed<Totals>(() => computeTotals(this.note(), rupeesInWords));
  readonly interState = computed(() => isInterState(this.note().seller, this.note().buyer));
  readonly hsnSummary = computed<HsnSummaryRow[]>(() =>
    buildHsnSummary(this.note().items, this.interState()),
  );

  readonly taxTotals = computed(() => {
    const lines = this.totals().taxLines;
    return {
      cgst: lines.reduce((sum, line) => sum + line.cgstPaise, 0),
      sgst: lines.reduce((sum, line) => sum + line.sgstPaise, 0),
      igst: lines.reduce((sum, line) => sum + line.igstPaise, 0),
    };
  });

  money(paise: Paise): string {
    return paiseToRupeeString(paise);
  }

  lineAmount(item: LineItem): string {
    return paiseToRupeeString(lineAmountPaise(item));
  }
}

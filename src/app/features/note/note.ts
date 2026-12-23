import { Component, computed, inject } from '@angular/core';
import { DraftStore } from '../../data/draft-store';
import { SettingsStore } from '../../data/settings-store';
import { buildHsnSummary, computeTotals, lineAmountPaise } from '../../core/calc';
import { rupeesInWords } from '../../core/number-to-words';
import { paiseToRupeeString, type Paise } from '../../core/money';
import { toCreditNote } from '../../core/editable';
import type { HsnSummaryRow, LineItem, Totals } from '../../core/types';

@Component({
  selector: 'app-note',
  templateUrl: './note.html',
  styleUrl: './note.css',
})
export class Note {
  private readonly draft = inject(DraftStore);
  private readonly settings = inject(SettingsStore);

  readonly note = computed(() => toCreditNote(this.draft.note()));
  readonly showHsn = this.settings.showHsn;
  readonly totals = computed<Totals>(() => computeTotals(this.note(), rupeesInWords));
  readonly hsnSummary = computed<HsnSummaryRow[]>(() =>
    buildHsnSummary(this.note().items, this.note().hsnRates),
  );

  readonly hsnTotals = computed(() => {
    const rows = this.hsnSummary();
    return {
      taxablePaise: rows.reduce((sum, row) => sum + row.taxablePaise, 0),
      cgstPaise: rows.reduce((sum, row) => sum + row.cgstPaise, 0),
      sgstPaise: rows.reduce((sum, row) => sum + row.sgstPaise, 0),
      totalTaxPaise: rows.reduce((sum, row) => sum + row.totalTaxPaise, 0),
    };
  });

  money(paise: Paise): string {
    return paiseToRupeeString(paise);
  }

  lineAmount(item: LineItem): string {
    return paiseToRupeeString(lineAmountPaise(item));
  }
}

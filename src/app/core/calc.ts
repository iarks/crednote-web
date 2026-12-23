import type { LineItem, HsnRate, HsnSummaryRow, CreditNote, Totals } from './types';
import { roundPaiseToRupee, type Paise } from './money';

export function lineAmountPaise(item: LineItem): Paise {
  const gross = item.qty * item.ratePaise;
  const discount = Math.floor((gross * item.discountPct) / 100);
  return Math.floor(gross - discount);
}

export function subtotalPaise(items: readonly LineItem[]): Paise {
  return items.reduce((sum, item) => sum + lineAmountPaise(item), 0);
}

function rateFor(hsn: string, hsnRates: readonly HsnRate[]): { cgstRatePct: number; sgstRatePct: number } {
  const match = hsnRates.find((rate) => rate.hsn.trim() === hsn.trim());
  return { cgstRatePct: match?.cgstRatePct ?? 0, sgstRatePct: match?.sgstRatePct ?? 0 };
}

export function buildHsnSummary(items: readonly LineItem[], hsnRates: readonly HsnRate[]): HsnSummaryRow[] {
  const taxableByHsn = new Map<string, Paise>();
  for (const item of items) {
    const prev = taxableByHsn.get(item.hsn) ?? 0;
    taxableByHsn.set(item.hsn, prev + lineAmountPaise(item));
  }
  return [...taxableByHsn].map(([hsn, taxablePaise]) => {
    const { cgstRatePct, sgstRatePct } = rateFor(hsn, hsnRates);
    const cgstPaise = Math.round((taxablePaise * cgstRatePct) / 100);
    const sgstPaise = Math.round((taxablePaise * sgstRatePct) / 100);
    return { hsn, cgstRatePct, sgstRatePct, taxablePaise, cgstPaise, sgstPaise, totalTaxPaise: cgstPaise + sgstPaise };
  });
}

export function computeTotals(note: CreditNote, inWords: (p: Paise) => string): Totals {
  const subtotal = subtotalPaise(note.items);
  const hsnSummary = buildHsnSummary(note.items, note.hsnRates);
  const cgstPaise = hsnSummary.reduce((sum, row) => sum + row.cgstPaise, 0);
  const sgstPaise = hsnSummary.reduce((sum, row) => sum + row.sgstPaise, 0);
  const preRound = subtotal + cgstPaise + sgstPaise;
  const roundOffPaise = note.roundOffPaise ?? roundPaiseToRupee(preRound) - preRound;
  const grossTotalPaise = preRound + roundOffPaise;
  const grossInWords = note.grossInWordsOverride.trim()
    ? note.grossInWordsOverride
    : inWords(grossTotalPaise);
  return {
    subtotalPaise: subtotal,
    cgstPaise,
    sgstPaise,
    roundOffPaise,
    grossTotalPaise,
    grossInWords,
  };
}

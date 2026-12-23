import type { LineItem, TaxLine, HsnSummaryRow, CreditNote, Totals } from './types';
import { roundPaiseToRupee, type Paise } from './money';

interface TaxParts {
  cgstPaise: Paise;
  sgstPaise: Paise;
}

function taxParts(taxablePaise: Paise, ratePct: number): TaxParts {
  const half = Math.round((taxablePaise * ratePct) / 2 / 100);
  return { cgstPaise: half, sgstPaise: half };
}

export function lineAmountPaise(item: LineItem): Paise {
  const gross = item.qty * item.ratePaise;
  const discount = Math.floor((gross * item.discountPct) / 100);
  return Math.floor(gross - discount);
}

export function subtotalPaise(items: readonly LineItem[]): Paise {
  return items.reduce((sum, item) => sum + lineAmountPaise(item), 0);
}

export function buildTaxLines(items: readonly LineItem[]): TaxLine[] {
  const taxableByRate = new Map<number, Paise>();
  for (const item of items) {
    const prev = taxableByRate.get(item.gstRatePct) ?? 0;
    taxableByRate.set(item.gstRatePct, prev + lineAmountPaise(item));
  }
  return [...taxableByRate].map(([ratePct, taxablePaise]) => ({
    ratePct,
    taxablePaise,
    ...taxParts(taxablePaise, ratePct),
  }));
}

export function buildHsnSummary(items: readonly LineItem[]): HsnSummaryRow[] {
  const groups = new Map<string, { hsn: string; ratePct: number; taxablePaise: Paise }>();
  for (const item of items) {
    const key = `${item.hsn}|${item.gstRatePct}`;
    const amount = lineAmountPaise(item);
    const group = groups.get(key);
    if (group) {
      group.taxablePaise += amount;
    } else {
      groups.set(key, { hsn: item.hsn, ratePct: item.gstRatePct, taxablePaise: amount });
    }
  }
  return [...groups.values()].map((group) => {
    const parts = taxParts(group.taxablePaise, group.ratePct);
    return {
      hsn: group.hsn,
      ratePct: group.ratePct,
      taxablePaise: group.taxablePaise,
      ...parts,
      totalTaxPaise: parts.cgstPaise + parts.sgstPaise,
    };
  });
}

export function computeTotals(note: CreditNote, inWords: (p: Paise) => string): Totals {
  const subtotal = subtotalPaise(note.items);
  const taxLines = buildTaxLines(note.items);
  const totalTaxPaise = taxLines.reduce((sum, line) => sum + line.cgstPaise + line.sgstPaise, 0);
  const preRound = subtotal + totalTaxPaise;
  const grossTotalPaise = roundPaiseToRupee(preRound);
  return {
    subtotalPaise: subtotal,
    taxLines,
    totalTaxPaise,
    roundOffPaise: grossTotalPaise - preRound,
    grossTotalPaise,
    grossInWords: inWords(grossTotalPaise),
  };
}

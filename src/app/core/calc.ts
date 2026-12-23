import type { LineItem, Party } from './types';
import type { Paise } from './money';

export function lineAmountPaise(item: LineItem): Paise {
  const gross = item.qty * item.ratePaise;
  const discount = Math.floor((gross * item.discountPct) / 100);
  return Math.floor(gross - discount);
}

export function subtotalPaise(items: readonly LineItem[]): Paise {
  return items.reduce((sum, item) => sum + lineAmountPaise(item), 0);
}

export function isInterState(seller: Party, buyer: Party): boolean {
  return seller.stateCode.trim() !== buyer.stateCode.trim();
}

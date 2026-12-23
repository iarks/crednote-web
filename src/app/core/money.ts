export type Paise = number;

export function rupeesToPaise(value: string | number): Paise {
  const rupees = typeof value === 'string' ? Number.parseFloat(value) : value;
  return Math.round(rupees * 100);
}

export function paiseToRupeeString(p: Paise): string {
  const sign = p < 0 ? '-' : '';
  const abs = Math.abs(p);
  const rupees = Math.trunc(abs / 100);
  const paise = abs % 100;
  return `${sign}${groupIndian(rupees)}.${String(paise).padStart(2, '0')}`;
}

export function roundPaiseToRupee(p: Paise): Paise {
  return Math.round(p / 100) * 100;
}

function groupIndian(rupees: number): string {
  const digits = rupees.toString();
  if (digits.length <= 3) {
    return digits;
  }
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${last3}`;
}

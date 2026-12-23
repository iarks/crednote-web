import type { Paise } from './money';

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function belowHundred(n: number): string {
  if (n < 20) {
    return ONES[n];
  }
  const tens = TENS[Math.floor(n / 10)];
  const ones = ONES[n % 10];
  return ones ? `${tens} ${ones}` : tens;
}

function belowThousand(n: number): string {
  if (n < 100) {
    return belowHundred(n);
  }
  const hundreds = `${ONES[Math.floor(n / 100)]} Hundred`;
  const rest = n % 100;
  return rest ? `${hundreds} ${belowHundred(rest)}` : hundreds;
}

function rupeesToWords(rupees: number): string {
  if (rupees === 0) {
    return 'Zero';
  }
  const parts: string[] = [];
  const crore = Math.floor(rupees / 10_000_000);
  const lakh = Math.floor((rupees % 10_000_000) / 100_000);
  const thousand = Math.floor((rupees % 100_000) / 1000);
  const hundreds = rupees % 1000;

  if (crore) {
    parts.push(`${belowThousand(crore)} Crore`);
  }
  if (lakh) {
    parts.push(`${belowHundred(lakh)} Lakh`);
  }
  if (thousand) {
    parts.push(`${belowHundred(thousand)} Thousand`);
  }
  if (hundreds) {
    parts.push(belowThousand(hundreds));
  }
  return parts.join(' ');
}

export function rupeesInWords(p: Paise): string {
  const abs = Math.abs(p);
  const rupees = Math.trunc(abs / 100);
  const paise = abs % 100;
  const rupeeClause = `${rupeesToWords(rupees)} Rupees`;
  return paise ? `${rupeeClause} and ${belowHundred(paise)} Paise Only` : `${rupeeClause} Only`;
}

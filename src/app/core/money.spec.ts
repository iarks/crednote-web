import { rupeesToPaise, paiseToRupeeString, roundPaiseToRupee } from './money';

describe('rupeesToPaise', () => {
  it('converts a decimal rupee string to paise', () => {
    expect(rupeesToPaise('1234.56')).toBe(123456);
  });

  it('converts a whole-rupee number to paise', () => {
    expect(rupeesToPaise(100)).toBe(10000);
  });

  it('converts zero', () => {
    expect(rupeesToPaise('0')).toBe(0);
  });
});

describe('paiseToRupeeString', () => {
  it('formats with two decimals and thousands grouping', () => {
    expect(paiseToRupeeString(123456)).toBe('1,234.56');
  });

  it('uses Indian lakh grouping', () => {
    expect(paiseToRupeeString(10000000)).toBe('1,00,000.00');
  });
});

describe('roundPaiseToRupee', () => {
  it('rounds a fraction above half up to the next rupee', () => {
    expect(roundPaiseToRupee(123456)).toBe(123500);
  });

  it('rounds a fraction below half down to the current rupee', () => {
    expect(roundPaiseToRupee(123449)).toBe(123400);
  });
});

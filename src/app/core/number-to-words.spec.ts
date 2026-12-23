import { rupeesInWords } from './number-to-words';

describe('rupeesInWords', () => {
  it('words a round hundred', () => {
    expect(rupeesInWords(10000)).toBe('One Hundred Rupees Only');
  });

  it('words lakhs with a paise clause', () => {
    expect(rupeesInWords(12345650)).toBe(
      'One Lakh Twenty Three Thousand Four Hundred Fifty Six Rupees and Fifty Paise Only',
    );
  });

  it('uses the crore unit for large amounts', () => {
    expect(rupeesInWords(1000000000)).toContain('Crore');
  });

  it('words zero', () => {
    expect(rupeesInWords(0)).toBe('Zero Rupees Only');
  });
});

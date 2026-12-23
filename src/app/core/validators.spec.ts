import { isValidGstin, isValidStateCode } from './validators';

describe('isValidGstin', () => {
  it('accepts a well-formed GSTIN', () => {
    expect(isValidGstin('27AAPFU0939F1ZV')).toBe(true);
  });

  it('rejects the wrong length', () => {
    expect(isValidGstin('27AAPFU0939F1Z')).toBe(false);
  });

  it('rejects lowercase', () => {
    expect(isValidGstin('27aapfu0939f1zv')).toBe(false);
  });
});

describe('isValidStateCode', () => {
  it('accepts a code in range', () => {
    expect(isValidStateCode('27')).toBe(true);
  });

  it('rejects a code above the valid range', () => {
    expect(isValidStateCode('40')).toBe(false);
  });
});

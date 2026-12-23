export const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const STATE_CODE_PATTERN = /^(0[1-9]|[1-2][0-9]|3[0-8])$/;

export function isValidGstin(value: string): boolean {
  return GSTIN_PATTERN.test(value);
}

export function isValidStateCode(value: string): boolean {
  return STATE_CODE_PATTERN.test(value.trim());
}

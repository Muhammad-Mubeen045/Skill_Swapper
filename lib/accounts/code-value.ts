// Preserve leading zeroes. Only common grouping separators may be dropped.
export function emailCodeValue(value: string) {
  if (value.length > 32) return null;
  const digits = value.trim().replace(/[ -]/g, "");
  return /^\d{6,10}$/.test(digits) ? digits : null;
}

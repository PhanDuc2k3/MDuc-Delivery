export function parsePositiveDecimal(value: string) {
  const text = value.trim();
  if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text)) return 0;
  const number = Number(text.replace(',', '.'));
  return Number.isFinite(number) && number > 0 ? number : 0;
}

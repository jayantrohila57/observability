const integerCountFormatter = new Intl.NumberFormat();

export function formatIntegerCount(value: number): string {
  return integerCountFormatter.format(value);
}

export function roundToTwoDecimalPlaces(n: number): number {
  return Math.round(n * 100) / 100
}
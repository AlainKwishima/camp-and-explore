export const LEGACY_RWF_CONVERSION_RATE = 1350;

export function formatRwf(amount: number): string {
  return `FRw ${Math.round(amount).toLocaleString("en-US")}`;
}

export function convertLegacyAmountToRwf(amount: number): number {
  return Math.round(amount * LEGACY_RWF_CONVERSION_RATE);
}

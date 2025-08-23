// USD formatting
const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function formatUsd(amount: number): string {
  if (Number.isNaN(amount)) return "$0.00";
  return usdFormatter.format(amount);
}

// MNT token configuration
// MNT has 18 decimals (like ETH)
export const MNT_DECIMALS = 18

// Helper function to convert USD amount to MNT using price feed
export function usdToMntUnits(usdAmount: number, mntPriceInUsd: number): bigint {
  const mntAmount = usdAmount / mntPriceInUsd
  return BigInt(Math.round(mntAmount * Math.pow(10, MNT_DECIMALS)))
}

// Helper function to convert MNT units to USD amount
export function mntUnitsToUsd(mntUnits: bigint, mntPriceInUsd: number): number {
  const mntAmount = Number(mntUnits) / Math.pow(10, MNT_DECIMALS)
  return mntAmount * mntPriceInUsd
}

// Helper function to format MNT amount for display
export function formatMntAmount(mntUnits: bigint): string {
  const mntAmount = Number(mntUnits) / Math.pow(10, MNT_DECIMALS)
  return mntAmount.toFixed(4)
}




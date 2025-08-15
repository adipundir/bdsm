const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function formatUsd(amount: number): string {
  if (Number.isNaN(amount)) return "$0.00";
  return usdFormatter.format(amount);
}




/**
 * Currency presentation helpers.
 *
 * All money is STORED as integer UGX (the accounting base currency). The owner
 * chooses the display currency from the dashboard, so switching between UGX and
 * USD never rewrites historical orders.
 */
export type CurrencyCode = "UGX" | "USD";

export type MoneyConfig = {
  currency: CurrencyCode;
  usdRate: number;
  showBothCurrencies?: boolean;
};

export const DEFAULT_MONEY: MoneyConfig = { currency: "UGX", usdRate: 3700, showBothCurrencies: false };

export function formatMoney(amountInUgw: number | null | undefined, config?: Partial<MoneyConfig> | null) {
  const amount = Number(amountInUgw ?? 0);
  const currency: CurrencyCode = config?.currency === "USD" ? "USD" : "UGX";
  const rate = Number(config?.usdRate) > 0 ? Number(config?.usdRate) : DEFAULT_MONEY.usdRate;

  if (currency === "USD") {
    const usd = amount / rate;
    const formatted = `$${new Intl.NumberFormat("en-US", {
      minimumFractionDigits: usd < 100 ? 2 : 0,
      maximumFractionDigits: usd < 100 ? 2 : 0,
    }).format(usd)}`;
    if (config?.showBothCurrencies) {
      return `${formatted} (UGX ${new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(amount)})`;
    }
    return formatted;
  }

  const formatted = `UGX ${new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(amount)}`;
  if (config?.showBothCurrencies) {
    return `${formatted} (~$${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount / rate)})`;
  }
  return formatted;
}

/** Compact money for tight cards and tables. */
export function formatMoneyShort(amountInUgw: number | null | undefined, config?: Partial<MoneyConfig> | null) {
  const amount = Number(amountInUgw ?? 0);
  const currency: CurrencyCode = config?.currency === "USD" ? "USD" : "UGX";
  const rate = Number(config?.usdRate) > 0 ? Number(config?.usdRate) : DEFAULT_MONEY.usdRate;
  if (currency === "USD") {
    return `$${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount / rate)}`;
  }
  if (amount >= 1_000_000) return `UGX ${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  if (amount >= 10_000) return `UGX ${Math.round(amount / 1000)}k`;
  return `UGX ${new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function priceRangeLabel(
  min: number | null | undefined,
  max: number | null | undefined,
  config?: Partial<MoneyConfig> | null,
) {
  if (min && max && max > min) return `${formatMoney(min, config)} to ${formatMoney(max, config)}`;
  if (min) return `from ${formatMoney(min, config)}`;
  if (max) return `up to ${formatMoney(max, config)}`;
  return "Request a quote";
}

"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_MONEY, formatMoney, formatMoneyShort, priceRangeLabel, type CurrencyCode } from "@/lib/money";

type MoneyContextValue = {
  currency: CurrencyCode;
  usdRate: number;
  showBothCurrencies: boolean;
  money: (amount: number | null | undefined) => string;
  moneyShort: (amount: number | null | undefined) => string;
  range: (min: number | null | undefined, max: number | null | undefined) => string;
  label: string;
};

const MoneyContext = createContext<MoneyContextValue | null>(null);

export function MoneyProvider({
  children,
  currency,
  usdRate,
  showBothCurrencies,
}: {
  children: ReactNode;
  currency: string;
  usdRate: number;
  showBothCurrencies: boolean;
}) {
  const value = useMemo<MoneyContextValue>(() => {
    const config = {
      currency: currency === "USD" ? ("USD" as const) : ("UGX" as const),
      usdRate: usdRate || DEFAULT_MONEY.usdRate,
      showBothCurrencies,
    };
    return {
      currency: config.currency,
      usdRate: config.usdRate,
      showBothCurrencies,
      money: (amount) => formatMoney(amount, config),
      moneyShort: (amount) => formatMoneyShort(amount, config),
      range: (min, max) => priceRangeLabel(min, max, config),
      label: config.currency,
    };
  }, [currency, usdRate, showBothCurrencies]);

  return <MoneyContext.Provider value={value}>{children}</MoneyContext.Provider>;
}

export function useMoney() {
  const context = useContext(MoneyContext);
  if (context) return context;
  // Safe fallback so isolated client widgets never crash.
  return {
    currency: "UGX" as CurrencyCode,
    usdRate: DEFAULT_MONEY.usdRate,
    showBothCurrencies: false,
    money: (amount: number | null | undefined) => formatMoney(amount, DEFAULT_MONEY),
    moneyShort: (amount: number | null | undefined) => formatMoneyShort(amount, DEFAULT_MONEY),
    range: (min: number | null | undefined, max: number | null | undefined) => priceRangeLabel(min, max, DEFAULT_MONEY),
    label: "UGX",
  } satisfies MoneyContextValue;
}

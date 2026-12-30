import type { CurrencyCode } from "./types";

export type Currency = {
  code: CurrencyCode;
  label: string;
  symbol: string;
  flag: string;
  /** Multiply PKR amount by this rate to convert. */
  rateFromPkr: number;
};

export const CURRENCIES: Record<CurrencyCode, Currency> = {
  PKR: { code: "PKR", label: "PKR — Rs", symbol: "Rs.", flag: "🇵🇰", rateFromPkr: 1 },
  USD: { code: "USD", label: "USD — $", symbol: "$", flag: "🇺🇸", rateFromPkr: 1 / 278 },
  EUR: { code: "EUR", label: "EUR — €", symbol: "€", flag: "🇪🇺", rateFromPkr: 1 / 302 },
  GBP: { code: "GBP", label: "GBP — £", symbol: "£", flag: "🇬🇧", rateFromPkr: 1 / 352 },
  CAD: { code: "CAD", label: "CAD — C$", symbol: "C$", flag: "🇨🇦", rateFromPkr: 1 / 204 },
  AED: { code: "AED", label: "AED — د.إ", symbol: "AED ", flag: "🇦🇪", rateFromPkr: 1 / 75.7 },
  AUD: { code: "AUD", label: "AUD — A$", symbol: "A$", flag: "🇦🇺", rateFromPkr: 1 / 182 },
  SAR: { code: "SAR", label: "SAR — ﷼", symbol: "SAR ", flag: "🇸🇦", rateFromPkr: 1 / 74.1 },
  QAR: { code: "QAR", label: "QAR — ﷼", symbol: "QAR ", flag: "🇶🇦", rateFromPkr: 1 / 76.4 },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export function formatMoney(amountPkr: number, currency: Currency): string {
  const value = amountPkr * currency.rateFromPkr;
  if (currency.code === "PKR") {
    return `${currency.symbol} ${Math.round(value).toLocaleString("en-PK")}`;
  }
  return `${currency.symbol}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function discountPercent(pricePkr: number, compareAtPkr: number | null): number | null {
  if (!compareAtPkr || compareAtPkr <= pricePkr) return null;
  return Math.round((1 - pricePkr / compareAtPkr) * 100);
}

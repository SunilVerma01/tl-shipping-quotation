import type { CurrencySettings } from "@/types/company";

export const DEFAULT_CURRENCY_SETTINGS: CurrencySettings = {
  defaultCurrency: "INR",
  currencies: [
    { code: "INR", name: "Indian Rupee", symbol: "₹", exchangeRate: 1 },
    { code: "USD", name: "US Dollar", symbol: "$", exchangeRate: 83.5 },
    { code: "EUR", name: "Euro", symbol: "€", exchangeRate: 90 },
    { code: "GBP", name: "British Pound", symbol: "£", exchangeRate: 105 },
    { code: "AED", name: "UAE Dirham", symbol: "د.إ", exchangeRate: 22.75 },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥", exchangeRate: 11.5 },
    { code: "SGD", name: "Singapore Dollar", symbol: "S$", exchangeRate: 62 },
    { code: "JPY", name: "Japanese Yen", symbol: "¥", exchangeRate: 0.56 },
  ],
};

export const CURRENCY_CODES = DEFAULT_CURRENCY_SETTINGS.currencies.map(
  (currency) => currency.code,
);

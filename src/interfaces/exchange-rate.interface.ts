export type ExchangeRateMode = "BCV_USD" | "BCV_EUR" | "PARALLEL_USD";

export interface ExchangeRateSettings {
  showBolivares: boolean;
  mode: ExchangeRateMode;
}

export interface ExchangeRateQuote {
  mode: ExchangeRateMode;
  source: string;
  label: string;
  currency: "USD" | "EUR";
  rate: number;
  fetchedAt: string;
}

export interface ExchangeRateDisplayState {
  settings: ExchangeRateSettings;
  quote: ExchangeRateQuote | null;
}

import "server-only";

import prisma from "@/lib/prisma";
import {
  DEFAULT_EXCHANGE_SETTINGS,
  SYSTEM_SETTING_KEYS,
} from "@/lib/settings/system-settings";
import type {
  ExchangeRateDisplayState,
  ExchangeRateMode,
  ExchangeRateQuote,
  ExchangeRateSettings,
} from "@/interfaces";

const RATE_CONFIG: Record<
  ExchangeRateMode,
  {
    endpoint: string;
    source: string;
    currency: "USD" | "EUR";
    label: string;
  }
> = {
  BCV_USD: {
    endpoint: "https://ve.dolarapi.com/v1/dolares/oficial",
    source: "oficial",
    currency: "USD",
    label: "BCV Dólar",
  },
  BCV_EUR: {
    endpoint: "https://ve.dolarapi.com/v1/euros/oficial",
    source: "oficial",
    currency: "EUR",
    label: "BCV Euro",
  },
  PARALLEL_USD: {
    endpoint: "https://ve.dolarapi.com/v1/dolares/paralelo",
    source: "paralelo",
    currency: "USD",
    label: "Paralelo",
  },
};

type DolarApiQuote = {
  fuente?: string;
  nombre?: string;
  moneda?: string;
  compra?: number;
  venta?: number;
  promedio?: number;
  fechaActualizacion?: string;
};

const isExchangeRateMode = (value: string): value is ExchangeRateMode =>
  value === "BCV_USD" || value === "BCV_EUR" || value === "PARALLEL_USD";

export const getExchangeRateSettings =
  async (): Promise<ExchangeRateSettings> => {
    const settings = await prisma.systemSetting.findMany({
      where: {
        key: {
          in: [
            SYSTEM_SETTING_KEYS.exchangeShowBolivares,
            SYSTEM_SETTING_KEYS.exchangeRateMode,
          ],
        },
      },
    });

    const map = new Map(settings.map((setting) => [setting.key, setting.value]));
    const showBolivares =
      map.get(SYSTEM_SETTING_KEYS.exchangeShowBolivares) !== "false";
    const modeValue =
      map.get(SYSTEM_SETTING_KEYS.exchangeRateMode) ??
      DEFAULT_EXCHANGE_SETTINGS.mode;

    return {
      showBolivares,
      mode: isExchangeRateMode(modeValue)
        ? modeValue
        : DEFAULT_EXCHANGE_SETTINGS.mode,
    };
  };

export const getExchangeRateQuote = async (
  mode: ExchangeRateMode,
): Promise<ExchangeRateQuote | null> => {
  const config = RATE_CONFIG[mode];

  try {
    const response = await fetch(config.endpoint, {
      next: { revalidate: 60 * 30 },
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as DolarApiQuote;
    const rate = Number(data.promedio);

    if (!Number.isFinite(rate) || rate <= 0) {
      return null;
    }

    return {
      mode,
      source: data.fuente ?? config.source,
      label: config.label,
      currency: config.currency,
      rate,
      fetchedAt: data.fechaActualizacion ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
};

export const getExchangeRateDisplayState =
  async (): Promise<ExchangeRateDisplayState> => {
    const settings = await getExchangeRateSettings();

    if (!settings.showBolivares) {
      return { settings, quote: null };
    }

    return {
      settings,
      quote: await getExchangeRateQuote(settings.mode),
    };
  };

export const getExchangeRatePreviewQuotes = async () => {
  const entries = await Promise.all(
    (Object.keys(RATE_CONFIG) as ExchangeRateMode[]).map(async (mode) => [
      mode,
      await getExchangeRateQuote(mode),
    ]),
  );

  return Object.fromEntries(entries) as Record<
    ExchangeRateMode,
    ExchangeRateQuote | null
  >;
};

export const getExchangeRateLabels = () => RATE_CONFIG;

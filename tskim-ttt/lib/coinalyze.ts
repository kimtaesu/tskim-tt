const BITGET_BASE_URL = "https://api.bitget.com/api/v2/mix/market";

const TIMEFRAMES = [
  { label: "5m", granularity: "5m", limit: 24 },
  { label: "15m", granularity: "15m", limit: 24 },
  { label: "1h", granularity: "1H", limit: 24 },
  { label: "4h", granularity: "4H", limit: 24 },
  { label: "1d", granularity: "1D", limit: 24 },
] as const;

type BitgetApiResponse<T> = {
  code: string;
  msg: string;
  data: T;
};

type BitgetCandleRow = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

export type CandlePoint = {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  baseVolume: number;
  quoteVolume: number;
};

export type TimeframeCandles = {
  label: (typeof TIMEFRAMES)[number]["label"];
  granularity: (typeof TIMEFRAMES)[number]["granularity"];
  candles: CandlePoint[];
};

function normalizeSymbol(symbol: string) {
  return symbol.trim().toUpperCase();
}

async function fetchBitgetCandles(
  symbol: string,
  granularity: string,
  limit: number,
): Promise<CandlePoint[]> {
  const url = new URL(`${BITGET_BASE_URL}/candles`);

  url.searchParams.set("symbol", normalizeSymbol(symbol));
  url.searchParams.set("productType", "USDT-FUTURES");
  url.searchParams.set("granularity", granularity);
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url, {
    next: {
      revalidate: 60,
    },
  });

  if (!response.ok) {
    throw new Error(`Bitget request failed with status ${response.status}.`);
  }

  const payload =
    (await response.json()) as BitgetApiResponse<BitgetCandleRow[]>;

  if (payload.code !== "00000") {
    throw new Error(`Bitget request failed: ${payload.msg}`);
  }

  return payload.data.map((row) => ({
    timestamp: Number(row[0]),
    open: Number(row[1]),
    high: Number(row[2]),
    low: Number(row[3]),
    close: Number(row[4]),
    baseVolume: Number(row[5]),
    quoteVolume: Number(row[6]),
  }));
}

export async function getMultiTimeframeCandles(symbol: string) {
  const normalized = normalizeSymbol(symbol);

  if (!normalized) {
    return {
      symbol: "",
      timeframes: [] as TimeframeCandles[],
    };
  }

  const timeframes = await Promise.all(
    TIMEFRAMES.map(async (timeframe) => ({
      label: timeframe.label,
      granularity: timeframe.granularity,
      candles: await fetchBitgetCandles(
        normalized,
        timeframe.granularity,
        timeframe.limit,
      ),
    })),
  );

  return {
    symbol: normalized,
    timeframes,
  };
}

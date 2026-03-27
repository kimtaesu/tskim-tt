import { getMultiTimeframeCandles } from "@/lib/coinalyze";

type HomeProps = {
  searchParams?: Promise<{
    symbol?: string;
  }>;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 4,
  }).format(value);
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

export default async function Home({ searchParams }: HomeProps) {
  const params = (await searchParams) ?? {};
  const requestedSymbol = params.symbol?.trim() || "BTCUSDT";
  const data = await getMultiTimeframeCandles(requestedSymbol);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#0f172a_0%,#111827_40%,#020617_100%)] px-6 py-10 text-slate-50">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/30 backdrop-blur">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">
            Bitget Candle Data
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            Bitget 선물 캔들을 5m, 15m, 1h, 4h, 1d로 조회합니다.
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
            엔드포인트:
            {" "}
            <code className="rounded bg-black/30 px-2 py-1 text-cyan-200">
              /api/v2/mix/market/candles
            </code>
          </p>
          <p className="mt-2 text-sm text-slate-400">
            예시:
            {" "}
            <code className="rounded bg-black/30 px-2 py-1 text-cyan-200">
              /?symbol=BTCUSDT
            </code>
          </p>
        </section>

        <section className="rounded-[1.75rem] border border-cyan-400/20 bg-slate-950/70 p-6">
          <p className="text-sm text-slate-400">Requested symbol</p>
          <p className="mt-2 text-3xl font-semibold text-cyan-200">
            {data.symbol}
          </p>
          <p className="mt-3 text-sm text-slate-400">
            `productType=USDT-FUTURES` 기준으로 최근 24개 캔들을 가져옵니다.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {data.timeframes.map((timeframe) => {
            const latest = timeframe.candles.at(-1);

            return (
              <article
                key={timeframe.label}
                className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
                      Timeframe
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-cyan-200">
                      {timeframe.label}
                    </h2>
                  </div>
                  {latest ? (
                    <div className="text-right">
                      <p className="text-sm text-slate-400">Latest close</p>
                      <p className="mt-1 text-xl font-medium text-emerald-300">
                        {formatNumber(latest.close)}
                      </p>
                    </div>
                  ) : null}
                </div>

                {timeframe.candles.length ? (
                  <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white/5 text-slate-300">
                        <tr>
                          <th className="px-4 py-3 font-medium">Time</th>
                          <th className="px-4 py-3 font-medium">O</th>
                          <th className="px-4 py-3 font-medium">H</th>
                          <th className="px-4 py-3 font-medium">L</th>
                          <th className="px-4 py-3 font-medium">C</th>
                        </tr>
                      </thead>
                      <tbody>
                        {timeframe.candles
                          .slice(-8)
                          .reverse()
                          .map((candle) => (
                            <tr
                              key={`${timeframe.label}-${candle.timestamp}`}
                              className="border-t border-white/10"
                            >
                              <td className="px-4 py-3 text-slate-300">
                                {formatDate(candle.timestamp)}
                              </td>
                              <td className="px-4 py-3">
                                {formatNumber(candle.open)}
                              </td>
                              <td className="px-4 py-3">
                                {formatNumber(candle.high)}
                              </td>
                              <td className="px-4 py-3">
                                {formatNumber(candle.low)}
                              </td>
                              <td className="px-4 py-3 font-medium text-cyan-200">
                                {formatNumber(candle.close)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200">
                    캔들 데이터가 없습니다.
                  </p>
                )}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

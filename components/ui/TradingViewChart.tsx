"use client";

import { useEffect, useRef, useState } from "react";

type TradingViewChartProps = {
  /** Full TradingView symbol, e.g. "BINANCE:BTCUSDT". */
  symbol: string;
  interval?: string;
};

/**
 * Embeds TradingView's advanced real-time chart widget (client-side only).
 * Re-initialises whenever the symbol changes.
 */
export default function TradingViewChart({
  symbol,
  interval = "60",
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoaded(false);
    container.innerHTML = "";

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget h-full w-full";
    container.appendChild(widget);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.onload = () => setLoaded(true);
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval,
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      hide_side_toolbar: true,
      hide_top_toolbar: false,
      allow_symbol_change: false,
      save_image: false,
      backgroundColor: "rgba(16, 18, 23, 1)",
      gridColor: "rgba(255, 255, 255, 0.06)",
      support_host: "https://www.tradingview.com",
    });
    container.appendChild(script);

    // Fallback: widgets can render before the script fires onload
    const t = setTimeout(() => setLoaded(true), 1800);
    return () => clearTimeout(t);
  }, [symbol, interval]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="tradingview-widget-container h-full w-full" />
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex items-center gap-2 font-mono text-xs text-muted">
            <span className="size-1.5 animate-glow-pulse rounded-full bg-accent" />
            Loading live chart…
          </div>
        </div>
      )}
    </div>
  );
}

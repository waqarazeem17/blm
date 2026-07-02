"use client";

import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import TradingViewChart from "@/components/ui/TradingViewChart";
import { markets } from "@/lib/content";

export default function LiveMarkets() {
  const [active, setActive] = useState(markets[0]);

  return (
    <section id="markets" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Live market"
            title="Live market charts"
            sub="Track real-time price action straight from TradingView — the same charts professional desks watch, embedded into BlackLine Matrix. Switch instruments below."
          />
          <Reveal delay={0.1}>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 font-mono text-xs text-muted">
              <span className="size-1.5 animate-glow-pulse rounded-full bg-accent" />
              Live · powered by TradingView
            </span>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-10">
          <div className="flex flex-wrap gap-2">
            {markets.map((m) => {
              const isActive = m.symbol === active.symbol;
              return (
                <button
                  key={m.symbol}
                  type="button"
                  onClick={() => setActive(m)}
                  aria-pressed={isActive}
                  className={`rounded-ctl border px-4 py-2 font-mono text-sm transition-all duration-200 active:scale-[.98] ${
                    isActive
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-line text-muted hover:border-white/25 hover:text-text"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 h-[420px] overflow-hidden rounded-card border border-line bg-panel sm:h-[520px]">
            <TradingViewChart symbol={active.tvSymbol} />
          </div>
          <p className="mt-3 font-mono text-xs text-muted/70">
            Charts are for education only. Nothing here is financial advice.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

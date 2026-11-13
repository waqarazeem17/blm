"use client";

import { BarChart3 } from "lucide-react";
import { useMemo, useState } from "react";
import { AreaChart, BarChart, GaugeRing } from "@/components/ui/charts";
import { computeStats } from "@/lib/trades";
import type { ClientTrade } from "@/lib/types";

const RANGES = [
  { key: "7d", label: "7 days", days: 7 },
  { key: "30d", label: "30 days", days: 30 },
  { key: "90d", label: "90 days", days: 90 },
  { key: "1y", label: "1 year", days: 365 },
  { key: "all", label: "All time", days: Infinity },
] as const;

export default function AnalyticsView({ trades }: { trades: ClientTrade[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("30d");

  const filtered = useMemo(() => {
    const conf = RANGES.find((r) => r.key === range)!;
    if (conf.days === Infinity) return trades;
    // eslint-disable-next-line react-hooks/purity -- relative-time filter needs current time
    const cutoff = Date.now() - conf.days * 86_400_000;
    return trades.filter((t) => new Date(t.executedAt).getTime() >= cutoff);
  }, [trades, range]);

  const stats = useMemo(() => computeStats(filtered), [filtered]);
  const closed = filtered.filter((t) => t.result === "WIN" || t.result === "LOSS");
  const rrBars = filtered
    .filter((t) => t.riskReward != null)
    .map((t) => ({ value: t.riskReward as number }));
  const pnlBars = closed.map((t) => ({ value: t.netPnl ?? 0 }));

  if (trades.length === 0) {
    return (
      <div className="p-5 lg:p-7">
        <Header range={range} setRange={setRange} />
        <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-card panel-terminal py-20 text-center">
          <BarChart3 className="size-8 text-muted" />
          <p className="max-w-sm text-sm text-muted">
            No trade data yet. Log trades in the journal and your win rate, P&amp;L, R:R, grade and
            consistency charts populate here automatically.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-7">
      <Header range={range} setRange={setRange} />

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {/* Improving — equity curve */}
        <Panel title="Are you improving?" hint="Cumulative net result" className="lg:col-span-2">
          {stats.equityCurve.length > 1 ? (
            <AreaChart
              data={stats.equityCurve.map((p) => p.value)}
              height={230}
              color={stats.netProfit >= 0 ? "var(--color-up)" : "var(--color-down)"}
            />
          ) : (
            <Empty />
          )}
        </Panel>

        {/* Win rate donut */}
        <Panel title="Win rate" hint={`${stats.wins}W / ${stats.losses}L`}>
          <div className="flex flex-col items-center py-2">
            <GaugeRing
              score={stats.winRate}
              label={`${Math.round(stats.winRate)}%`}
              color={stats.winRate >= 50 ? "var(--color-up)" : "var(--color-down)"}
            />
          </div>
        </Panel>

        {/* Risk managed — R:R bars */}
        <Panel title="Is risk managed?" hint={stats.avgRR != null ? `Avg 1:${stats.avgRR}` : "No R:R data"}>
          {rrBars.length ? <BarChart data={rrBars} height={190} colorPos="var(--color-accent)" /> : <Empty />}
        </Panel>

        {/* Grade */}
        <Panel title="Performance grade" hint={`Score ${stats.gradeScore}/100`}>
          <div className="flex flex-col items-center py-2">
            <GaugeRing
              score={stats.gradeScore}
              label={stats.grade}
              color={stats.gradeScore >= 65 ? "var(--color-up)" : stats.gradeScore >= 35 ? "var(--color-accent)" : "var(--color-down)"}
            />
          </div>
        </Panel>

        {/* Consistency — per-trade P&L bars */}
        <Panel title="Are you consistent?" hint="Net result per closed trade">
          {pnlBars.length ? <BarChart data={pnlBars} height={190} /> : <Empty />}
        </Panel>
      </div>
    </div>
  );
}

function Header({
  range,
  setRange,
}: {
  range: string;
  setRange: (r: (typeof RANGES)[number]["key"]) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Five diagnostics on your edge: improvement, win rate, risk, grade and consistency.
        </p>
      </div>
      <div className="flex flex-wrap gap-1 rounded-ctl border border-line bg-panel p-1">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRange(r.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              range === r.key ? "bg-accent text-white" : "text-muted hover:text-text"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Panel({
  title,
  hint,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-card panel-terminal p-5 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold">{title}</h2>
        {hint && <span className="font-mono text-[11px] text-muted">{hint}</span>}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Empty() {
  return (
    <div className="flex h-[190px] items-center justify-center rounded-ctl border border-dashed border-line">
      <p className="text-xs text-muted">Not enough data for this range.</p>
    </div>
  );
}

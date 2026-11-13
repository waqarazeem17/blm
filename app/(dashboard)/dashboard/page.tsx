import { ArrowUpRight, Flame, Plus, Target } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RiskCalculatorForm } from "@/components/dashboard/RiskCalculator";
import { AreaChart, GaugeRing, Meter } from "@/components/ui/charts";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { computeStats } from "@/lib/trades";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const gradeColor: Record<string, string> = {
  A: "var(--color-up)",
  B: "var(--color-up)",
  C: "var(--color-accent)",
  D: "var(--color-accent-2)",
  E: "var(--color-down)",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [trades, mt5] = await Promise.all([
    prisma.trade.findMany({ where: { userId: user.id }, orderBy: { executedAt: "desc" } }),
    prisma.mt5Account.findUnique({ where: { userId: user.id } }),
  ]);
  const stats = computeStats(trades);
  const liveBalance = mt5?.connected ? mt5.balance : undefined;
  const firstName = user.fullName.split(" ")[0];
  const recent = trades.slice(0, 6);
  const curve = stats.equityCurve.length ? stats.equityCurve.map((p) => p.value) : [0, 0];

  return (
    <div className="p-5 lg:p-7">
      {/* header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wider text-accent uppercase">{greeting()}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{firstName}</h1>
          <p className="mt-1 text-sm text-muted">Your desk, at a glance.</p>
        </div>
        <div className="flex items-center gap-2.5">
          {stats.streak !== 0 && (
            <span
              className={`flex items-center gap-1.5 rounded-ctl border px-3 py-2 text-sm font-medium ${
                stats.streak > 0 ? "border-up/30 bg-up/10 text-up" : "border-down/30 bg-down/10 text-down"
              }`}
            >
              <Flame className="size-4" />
              {Math.abs(stats.streak)} {stats.streak > 0 ? "win" : "loss"} streak
            </span>
          )}
          <Link
            href="/trades"
            className="flex h-10 items-center gap-1.5 rounded-ctl bg-accent px-4 text-sm font-medium text-white transition-[filter] hover:brightness-110"
          >
            <Plus className="size-4" /> New Trade
          </Link>
        </div>
      </div>

      {/* stat tiles */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile
          label="Net Profit"
          value={`${stats.netProfit > 0 ? "+" : ""}${stats.netProfit}%`}
          tone={stats.netProfit >= 0 ? "up" : "down"}
        />
        <Tile label="Win Rate" value={`${stats.winRate}%`} tone={stats.winRate >= 50 ? "up" : "down"}>
          <Meter value={stats.winRate} color="var(--color-up)" />
        </Tile>
        <Tile label="Avg R:R" value={stats.avgRR != null ? `1:${stats.avgRR}` : "N/A"} tone="accent" />
        <Tile label="AI Grade" value={stats.grade} tone="accent">
          <Meter value={stats.gradeScore} color={gradeColor[stats.grade]} />
        </Tile>
      </div>

      {/* main grid */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* equity curve */}
        <div className="rounded-card panel-terminal p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold">Equity Curve</h2>
              <p className="text-xs text-muted">Cumulative net result across closed trades</p>
            </div>
            <span
              className={`font-mono text-sm ${stats.netProfit >= 0 ? "text-up" : "text-down"}`}
            >
              {stats.netProfit > 0 ? "+" : ""}
              {stats.netProfit}%
            </span>
          </div>
          <div className="mt-4">
            {stats.equityCurve.length > 1 ? (
              <AreaChart
                data={curve}
                height={220}
                color={stats.netProfit >= 0 ? "var(--color-up)" : "var(--color-down)"}
              />
            ) : (
              <EmptyBlock text="Log a few closed trades to plot your equity curve." />
            )}
          </div>
        </div>

        {/* grade gauge */}
        <div className="flex flex-col items-center justify-center rounded-card panel-terminal p-5">
          <h2 className="self-start font-display text-sm font-semibold">Performance Grade</h2>
          <div className="relative my-3 flex items-center justify-center">
            <GaugeRing score={stats.gradeScore} label={stats.grade} color={gradeColor[stats.grade]} />
          </div>
          <p className="font-mono text-xs text-muted">Score {stats.gradeScore}/100</p>
          <Link
            href="/ai-analysis"
            className="mt-3 flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            View AI breakdown <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        {/* recent trades */}
        <div className="rounded-card panel-terminal p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">Recent Trades</h2>
            <Link href="/trades" className="text-xs font-medium text-accent hover:underline">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <EmptyBlock text="No trades yet. Start logging to see activity." />
          ) : (
            <div className="mt-3 divide-y divide-line/60">
              {recent.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex size-8 items-center justify-center rounded-ctl text-xs font-bold ${
                        t.direction === "SELL" ? "bg-down/10 text-down" : "bg-up/10 text-up"
                      }`}
                    >
                      {t.direction === "SELL" ? "S" : "B"}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{t.symbol}</p>
                      <p className="font-mono text-[11px] text-muted">
                        {new Date(t.executedAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        })}
                        {t.session ? ` · ${t.session}` : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-sm ${
                      (t.netPnl ?? 0) > 0 ? "text-up" : (t.netPnl ?? 0) < 0 ? "text-down" : "text-muted"
                    }`}
                  >
                    {t.netPnl != null ? `${t.netPnl > 0 ? "+" : ""}${t.netPnl}%` : "OPEN"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* risk calculator */}
        <div className="rounded-card panel-terminal p-5">
          <div className="mb-3 flex items-center gap-2">
            <Target className="size-4 text-accent" />
            <h2 className="font-display text-sm font-semibold">Risk Calculator</h2>
          </div>
          <RiskCalculatorForm defaultBalance={liveBalance} />
        </div>
      </div>
    </div>
  );
}

function Tile({
  label,
  value,
  tone = "default",
  children,
}: {
  label: string;
  value: string;
  tone?: "default" | "up" | "down" | "accent";
  children?: React.ReactNode;
}) {
  const color =
    tone === "up" ? "text-up" : tone === "down" ? "text-down" : tone === "accent" ? "text-accent" : "text-text";
  return (
    <div className="rounded-card panel-terminal p-4">
      <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className={`mt-1.5 font-display text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      {children && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

function EmptyBlock({ text }: { text: string }) {
  return (
    <div className="flex h-[200px] items-center justify-center rounded-ctl border border-dashed border-line text-center">
      <p className="max-w-xs px-4 text-sm text-muted">{text}</p>
    </div>
  );
}

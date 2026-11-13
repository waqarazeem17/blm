import { BrainCircuit, CheckCircle2, Lightbulb, TrendingDown } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GaugeRing } from "@/components/ui/charts";
import { prisma } from "@/lib/db";
import { generateInsights } from "@/lib/insights";
import { getCurrentUser } from "@/lib/session";
import { computeStats } from "@/lib/trades";
import { toClientTrade } from "@/lib/types";

const gradeColor: Record<string, string> = {
  A: "var(--color-up)",
  B: "var(--color-up)",
  C: "var(--color-accent)",
  D: "var(--color-accent-2)",
  E: "var(--color-down)",
};

export default async function AiAnalysisPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const raw = await prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: { executedAt: "asc" },
  });
  const trades = raw.map(toClientTrade);
  const stats = computeStats(trades);
  const report = generateInsights(trades, stats);
  const closedCount = trades.filter((t) => t.result === "WIN" || t.result === "LOSS").length;

  if (closedCount === 0) {
    return (
      <div className="p-5 lg:p-7">
        <div className="flex flex-col items-center justify-center gap-3 rounded-card panel-terminal py-20 text-center">
          <BrainCircuit className="size-9 text-accent" />
          <h1 className="font-display text-xl font-bold">No data to analyse yet</h1>
          <p className="max-w-sm text-sm text-muted">
            Log a few closed trades and the engine will grade your edge, surface strengths and focus
            areas, and generate tailored suggestions.
          </p>
          <Link
            href="/trades"
            className="mt-2 flex h-10 items-center rounded-ctl bg-accent px-5 text-sm font-medium text-white hover:brightness-110"
          >
            Open Trade Journal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-7">
      <div className="flex items-center gap-2">
        <BrainCircuit className="size-5 text-accent" />
        <h1 className="font-display text-2xl font-bold tracking-tight">AI Insights</h1>
      </div>
      <p className="mt-1 text-sm text-muted">Transparent, rule-based grading of your trading edge.</p>

      {/* headline + grade */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-card panel-terminal p-6">
          <GaugeRing score={stats.gradeScore} label={stats.grade} color={gradeColor[stats.grade]} />
          <p className="mt-2 font-mono text-xs text-muted">Score {stats.gradeScore}/100</p>
        </div>
        <div className="flex flex-col justify-center rounded-card panel-terminal p-6 lg:col-span-2">
          <p className="text-[11px] font-semibold tracking-wider text-accent uppercase">Verdict</p>
          <p className="mt-2 font-display text-lg leading-snug font-medium">{report.headline}</p>
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 text-center">
            <Metric label="Avg Win" value={`+${report.breakdown.avgWin}%`} tone="up" />
            <Metric label="Avg Loss" value={`-${report.breakdown.avgLoss}%`} tone="down" />
            <Metric
              label="Expectancy"
              value={`${report.breakdown.expectancy > 0 ? "+" : ""}${report.breakdown.expectancy}%`}
              tone={report.breakdown.expectancy >= 0 ? "up" : "down"}
            />
          </div>
        </div>
      </div>

      {/* strengths + focus */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Column
          title="Strengths"
          icon={<CheckCircle2 className="size-4 text-up" />}
          items={report.strengths}
          empty="Keep logging — strengths appear as your edge emerges."
          tone="up"
        />
        <Column
          title="Focus Areas"
          icon={<TrendingDown className="size-4 text-down" />}
          items={report.focus}
          empty="No major leaks detected. Solid discipline."
          tone="down"
        />
      </div>

      {/* suggestions */}
      <div className="mt-4 rounded-card panel-terminal p-5">
        <div className="mb-3 flex items-center gap-2">
          <Lightbulb className="size-4 text-accent" />
          <h2 className="font-display text-sm font-semibold">Smart Suggestions</h2>
        </div>
        <ul className="space-y-2.5">
          {report.suggestions.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-text">
              <span className="mt-0.5 font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-muted">{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone: "up" | "down" }) {
  return (
    <div>
      <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className={`mt-1 font-mono text-lg font-medium ${tone === "up" ? "text-up" : "text-down"}`}>{value}</p>
    </div>
  );
}

function Column({
  title,
  icon,
  items,
  empty,
  tone,
}: {
  title: string;
  icon: React.ReactNode;
  items: { title: string; detail: string }[];
  empty: string;
  tone: "up" | "down";
}) {
  return (
    <div className="rounded-card panel-terminal p-5">
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h2 className="font-display text-sm font-semibold">{title}</h2>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((it, i) => (
            <li key={i} className="rounded-ctl border border-line bg-surface/60 p-3">
              <p className={`text-sm font-medium ${tone === "up" ? "text-up" : "text-down"}`}>{it.title}</p>
              <p className="mt-0.5 text-xs text-muted">{it.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

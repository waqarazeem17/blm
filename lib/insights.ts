import type { TradeStats } from "@/lib/trades";
import type { ClientTrade } from "@/lib/types";

export type Insight = { title: string; detail: string };

export type InsightReport = {
  headline: string;
  strengths: Insight[];
  focus: Insight[];
  suggestions: string[];
  breakdown: {
    bestSession: { name: string; pnl: number } | null;
    worstSession: { name: string; pnl: number } | null;
    topSymbol: { name: string; count: number } | null;
    avgWin: number;
    avgLoss: number;
    expectancy: number;
  };
};

function groupSum(trades: ClientTrade[], key: "session" | "symbol") {
  const map = new Map<string, number>();
  const counts = new Map<string, number>();
  for (const t of trades) {
    const k = (t[key] as string | null) ?? "—";
    map.set(k, (map.get(k) ?? 0) + (t.netPnl ?? 0));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return { map, counts };
}

/** Transparent, rule-based performance analysis derived from the trade log. */
export function generateInsights(trades: ClientTrade[], stats: TradeStats): InsightReport {
  const closed = trades.filter((t) => t.result === "WIN" || t.result === "LOSS");
  const wins = closed.filter((t) => t.result === "WIN").map((t) => t.netPnl ?? 0);
  const losses = closed.filter((t) => t.result === "LOSS").map((t) => Math.abs(t.netPnl ?? 0));
  const avgWin = wins.length ? wins.reduce((a, b) => a + b, 0) / wins.length : 0;
  const avgLoss = losses.length ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;
  const winRate = stats.winRate / 100;
  const expectancy = winRate * avgWin - (1 - winRate) * avgLoss;

  const { map: sessionPnl } = groupSum(trades, "session");
  const sessionEntries = [...sessionPnl.entries()].filter(([k]) => k !== "—");
  sessionEntries.sort((a, b) => b[1] - a[1]);
  const bestSession = sessionEntries.length ? { name: sessionEntries[0][0], pnl: Math.round(sessionEntries[0][1] * 100) / 100 } : null;
  const worstSession =
    sessionEntries.length > 1
      ? { name: sessionEntries[sessionEntries.length - 1][0], pnl: Math.round(sessionEntries[sessionEntries.length - 1][1] * 100) / 100 }
      : null;

  const { counts: symbolCounts } = groupSum(trades, "symbol");
  const symbolEntries = [...symbolCounts.entries()].filter(([k]) => k !== "—");
  symbolEntries.sort((a, b) => b[1] - a[1]);
  const topSymbol = symbolEntries.length ? { name: symbolEntries[0][0], count: symbolEntries[0][1] } : null;

  const strengths: Insight[] = [];
  const focus: Insight[] = [];
  const suggestions: string[] = [];

  if (stats.winRate >= 55)
    strengths.push({ title: "Strong hit rate", detail: `You win ${stats.winRate}% of closed trades — well above breakeven.` });
  if ((stats.avgRR ?? 0) >= 2)
    strengths.push({ title: "Healthy R:R", detail: `Average reward-to-risk of 1:${stats.avgRR} lets winners outrun losers.` });
  if (expectancy > 0)
    strengths.push({ title: "Positive expectancy", detail: `Each trade nets ~${expectancy.toFixed(2)}% on average — a mathematically profitable system.` });
  if (bestSession)
    strengths.push({ title: `${bestSession.name} is your edge`, detail: `Your best session by net result (${bestSession.pnl > 0 ? "+" : ""}${bestSession.pnl}%).` });

  if (stats.winRate < 45 && closed.length >= 3)
    focus.push({ title: "Low win rate", detail: `Only ${stats.winRate}% of trades close green. Tighten entry criteria or confirmation.` });
  if ((stats.avgRR ?? 0) < 1.5 && stats.avgRR != null)
    focus.push({ title: "Thin reward-to-risk", detail: `Average 1:${stats.avgRR}. Aim for 1:2+ so a sub-50% win rate still profits.` });
  if (expectancy <= 0 && closed.length >= 3)
    focus.push({ title: "Negative expectancy", detail: "Current win rate and R:R combine to lose money over time — adjust one or both." });
  if (stats.streak <= -3)
    focus.push({ title: "Active losing streak", detail: `${Math.abs(stats.streak)} losses in a row. Consider reducing size or stepping back.` });
  if (worstSession && worstSession.pnl < 0)
    focus.push({ title: `${worstSession.name} is bleeding`, detail: `Net ${worstSession.pnl}% in this session — review or avoid it.` });

  // suggestions
  if ((stats.avgRR ?? 0) < 2) suggestions.push("Set a minimum 1:2 reward-to-risk before entering — skip setups that don't offer it.");
  if (stats.winRate < 50) suggestions.push("Journal a screenshot for every trade and tag the setup; review losers weekly for a repeating leak.");
  if (bestSession) suggestions.push(`Concentrate risk in the ${bestSession.name} session where your data shows the clearest edge.`);
  if (avgLoss > avgWin && avgWin > 0) suggestions.push("Your average loss exceeds your average win — cut losers faster or let winners run to target.");
  if (suggestions.length === 0) suggestions.push("Keep executing your plan and logging consistently — your metrics are healthy.");

  const headline =
    closed.length === 0
      ? "Log a few closed trades to generate a full analysis."
      : expectancy > 0
        ? `Grade ${stats.grade}: your system is currently profitable with ${expectancy.toFixed(2)}% expectancy per trade.`
        : `Grade ${stats.grade}: your edge needs work — expectancy is ${expectancy.toFixed(2)}% per trade.`;

  return {
    headline,
    strengths,
    focus,
    suggestions,
    breakdown: {
      bestSession,
      worstSession,
      topSymbol,
      avgWin: Math.round(avgWin * 100) / 100,
      avgLoss: Math.round(avgLoss * 100) / 100,
      expectancy: Math.round(expectancy * 100) / 100,
    },
  };
}

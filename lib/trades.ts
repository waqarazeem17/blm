export type TradeResult = "WIN" | "LOSS" | "BREAKEVEN" | "OPEN";

/** Minimal structural shape stats need — works with Date or ISO-string dates. */
export type TradeInput = {
  netPnl: number | null;
  exitPrice: number | null;
  riskReward: number | null;
  riskPercent: number | null;
  executedAt: Date | string;
};

/** Derive a trade's outcome from its net P&L / exit price. */
export function deriveResult(trade: { netPnl: number | null; exitPrice: number | null }): TradeResult {
  if (trade.exitPrice == null && trade.netPnl == null) return "OPEN";
  const pnl = trade.netPnl ?? 0;
  if (pnl > 0) return "WIN";
  if (pnl < 0) return "LOSS";
  return "BREAKEVEN";
}

export type TradeStats = {
  total: number;
  closed: number;
  wins: number;
  losses: number;
  winRate: number; // 0-100
  netProfit: number; // sum of netPnl %
  avgRR: number | null;
  bestTrade: number;
  worstTrade: number;
  grade: Grade;
  gradeScore: number; // 0-100
  streak: number; // signed: + winning streak, - losing streak
  equityCurve: { i: number; value: number; date: string }[];
};

export type Grade = "A" | "B" | "C" | "D" | "E";

/** Map a 0-100 composite score to a letter grade. */
export function scoreToGrade(score: number): Grade {
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 35) return "D";
  return "E";
}

/**
 * Composite performance score (0-100) blending win rate, expectancy,
 * average R:R and risk discipline. Intentionally transparent & rule-based.
 */
export function computeGradeScore(input: {
  winRate: number;
  avgRR: number | null;
  netProfit: number;
  avgRisk: number | null;
  closed: number;
}): number {
  if (input.closed === 0) return 0;
  const winComponent = Math.min(input.winRate, 100) * 0.4; // up to 40
  const rrComponent = Math.min((input.avgRR ?? 0) / 3, 1) * 30; // up to 30 (R:R of 3+ maxes)
  const profitComponent = Math.max(Math.min(input.netProfit / 20, 1), -1) * 20 + 20; // 0-40 clipped → weight 20
  const scaledProfit = Math.max(Math.min(profitComponent, 40), 0) * 0.5; // up to 20
  const riskComponent =
    input.avgRisk == null ? 5 : Math.max(0, 1 - Math.max(input.avgRisk - 2, 0) / 8) * 10; // disciplined risk (<=2%) → up to 10
  return Math.round(Math.max(0, Math.min(100, winComponent + rrComponent + scaledProfit + riskComponent)));
}

/** Compute all aggregate stats + equity curve for a set of trades. */
export function computeStats(trades: TradeInput[]): TradeStats {
  const withResult = trades.map((t) => ({ ...t, _result: deriveResult(t) }));
  const closedTrades = withResult.filter((t) => t._result !== "OPEN");
  const wins = closedTrades.filter((t) => t._result === "WIN").length;
  const losses = closedTrades.filter((t) => t._result === "LOSS").length;
  const closed = closedTrades.length;
  const winRate = closed > 0 ? (wins / closed) * 100 : 0;

  const pnls = closedTrades.map((t) => t.netPnl ?? 0);
  const netProfit = pnls.reduce((a, b) => a + b, 0);
  const bestTrade = pnls.length ? Math.max(...pnls) : 0;
  const worstTrade = pnls.length ? Math.min(...pnls) : 0;

  const rrs = trades.map((t) => t.riskReward).filter((v): v is number => v != null && v > 0);
  const avgRR = rrs.length ? rrs.reduce((a, b) => a + b, 0) / rrs.length : null;

  const risks = trades.map((t) => t.riskPercent).filter((v): v is number => v != null && v > 0);
  const avgRisk = risks.length ? risks.reduce((a, b) => a + b, 0) / risks.length : null;

  // streak from most recent closed trades (chronological)
  const chrono = [...closedTrades].sort(
    (a, b) => new Date(a.executedAt).getTime() - new Date(b.executedAt).getTime()
  );
  let streak = 0;
  for (let k = chrono.length - 1; k >= 0; k--) {
    const r = chrono[k]._result;
    if (r === "WIN") {
      if (streak < 0) break;
      streak++;
    } else if (r === "LOSS") {
      if (streak > 0) break;
      streak--;
    } else break;
  }

  // equity curve: cumulative netPnl over closed trades chronologically
  let running = 0;
  const equityCurve = chrono.map((t, i) => {
    running += t.netPnl ?? 0;
    return {
      i,
      value: Math.round(running * 100) / 100,
      date: new Date(t.executedAt).toISOString(),
    };
  });

  const gradeScore = computeGradeScore({ winRate, avgRR, netProfit, avgRisk, closed });

  return {
    total: trades.length,
    closed,
    wins,
    losses,
    winRate: Math.round(winRate * 10) / 10,
    netProfit: Math.round(netProfit * 100) / 100,
    avgRR: avgRR != null ? Math.round(avgRR * 100) / 100 : null,
    bestTrade: Math.round(bestTrade * 100) / 100,
    worstTrade: Math.round(worstTrade * 100) / 100,
    grade: scoreToGrade(gradeScore),
    gradeScore,
    streak,
    equityCurve,
  };
}

export const TIMEFRAMES = ["M1", "M5", "M15", "M30", "H1", "H4", "D1", "W1"] as const;
export const SESSIONS = ["Asian", "London", "NewYork", "Overlap", "Other"] as const;
export const DIRECTIONS = ["BUY", "SELL"] as const;

/** Serializable trade shape passed from server components to client components. */
export type ClientTrade = {
  id: string;
  symbol: string;
  timeframe: string | null;
  direction: string;
  entryPrice: number;
  exitPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  riskReward: number | null;
  netPnl: number | null;
  profitAmount: number | null;
  result: string | null;
  session: string | null;
  ictModel: string | null;
  lotSize: number | null;
  riskPercent: number | null;
  screenshotUrl: string | null;
  analysis: string | null;
  psychology: string | null;
  notes: string | null;
  source: string;
  executedAt: string;
};

import type { Trade } from "@prisma/client";

export function toClientTrade(t: Trade): ClientTrade {
  return {
    id: t.id,
    symbol: t.symbol,
    timeframe: t.timeframe,
    direction: t.direction,
    entryPrice: t.entryPrice,
    exitPrice: t.exitPrice,
    stopLoss: t.stopLoss,
    takeProfit: t.takeProfit,
    riskReward: t.riskReward,
    netPnl: t.netPnl,
    profitAmount: t.profitAmount,
    result: t.result,
    session: t.session,
    ictModel: t.ictModel,
    lotSize: t.lotSize,
    riskPercent: t.riskPercent,
    screenshotUrl: t.screenshotUrl,
    analysis: t.analysis,
    psychology: t.psychology,
    notes: t.notes,
    source: t.source,
    executedAt: t.executedAt.toISOString(),
  };
}

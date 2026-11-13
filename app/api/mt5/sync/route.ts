import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { userIdFromSyncToken } from "@/lib/mt5";

function num(v: unknown): number | null {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

type IncomingTrade = {
  externalId: string | number;
  symbol: string;
  direction?: string;
  entryPrice?: number;
  exitPrice?: number | null;
  stopLoss?: number | null;
  takeProfit?: number | null;
  lotSize?: number | null;
  profitAmount?: number | null;
  netPnl?: number | null;
  openedAt?: string;
  closedAt?: string | null;
};

function resultFor(profit: number | null, closed: boolean): string {
  if (!closed) return "OPEN";
  if (profit == null) return "BREAKEVEN";
  if (profit > 0) return "WIN";
  if (profit < 0) return "LOSS";
  return "BREAKEVEN";
}

export async function POST(req: Request) {
  const userId = await userIdFromSyncToken(req);
  if (!userId) return NextResponse.json({ error: "Invalid or missing sync token." }, { status: 401 });

  const body = await req.json();
  const acct = body.account ?? {};
  const trades: IncomingTrade[] = Array.isArray(body.trades) ? body.trades : [];

  // Update the account snapshot (balance/equity drive the risk calculator).
  await prisma.mt5Account.update({
    where: { userId },
    data: {
      balance: num(acct.balance) ?? 0,
      equity: num(acct.equity) ?? 0,
      currency: acct.currency ? String(acct.currency) : "USD",
      leverage: num(acct.leverage) != null ? Math.round(num(acct.leverage)!) : null,
      name: acct.name ? String(acct.name) : undefined,
      connected: true,
      lastSyncAt: new Date(),
    },
  });

  let upserted = 0;
  for (const t of trades) {
    const externalId = String(t.externalId ?? "").trim();
    if (!externalId || !t.symbol) continue;

    const entryPrice = num(t.entryPrice);
    if (entryPrice == null) continue;

    const exitPrice = num(t.exitPrice);
    const profitAmount = num(t.profitAmount);
    const closed = t.closedAt != null;
    const direction = t.direction === "SELL" ? "SELL" : "BUY";

    // net % — trust the bridge, else derive from the price move
    let netPnl = num(t.netPnl);
    if (netPnl == null && exitPrice != null) {
      const move = direction === "SELL" ? entryPrice - exitPrice : exitPrice - entryPrice;
      netPnl = Math.round((move / entryPrice) * 10000) / 100;
    }

    const executedAt = t.closedAt ? new Date(t.closedAt) : t.openedAt ? new Date(t.openedAt) : new Date();

    const data = {
      symbol: String(t.symbol).toUpperCase(),
      direction,
      entryPrice,
      exitPrice,
      stopLoss: num(t.stopLoss),
      takeProfit: num(t.takeProfit),
      lotSize: num(t.lotSize),
      profitAmount,
      netPnl,
      result: resultFor(profitAmount ?? netPnl, closed),
      source: "MT5",
      executedAt,
    };

    await prisma.trade.upsert({
      where: { userId_externalId: { userId, externalId } },
      create: { userId, externalId, ...data },
      update: data,
    });
    upserted++;
  }

  return NextResponse.json({ ok: true, synced: upserted });
}

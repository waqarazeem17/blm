import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { deriveResult } from "@/lib/trades";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const trades = await prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: { executedAt: "desc" },
  });
  return NextResponse.json({ trades });
}

function num(v: unknown): number | null {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const body = await req.json();
  const symbol = String(body.symbol ?? "").trim().toUpperCase();
  const entryPrice = num(body.entryPrice);
  const direction = body.direction === "SELL" ? "SELL" : "BUY";

  if (!symbol) return NextResponse.json({ error: "Symbol is required." }, { status: 400 });
  if (entryPrice == null)
    return NextResponse.json({ error: "A valid entry price is required." }, { status: 400 });

  const netPnl = num(body.netPnl);
  const exitPrice = num(body.exitPrice);
  const result = deriveResult({ netPnl, exitPrice });

  const trade = await prisma.trade.create({
    data: {
      userId: user.id,
      symbol,
      direction,
      entryPrice,
      exitPrice,
      stopLoss: num(body.stopLoss),
      takeProfit: num(body.takeProfit),
      riskReward: num(body.riskReward),
      netPnl,
      result,
      timeframe: body.timeframe || null,
      session: body.session || null,
      ictModel: body.ictModel ? String(body.ictModel).trim() : null,
      lotSize: num(body.lotSize),
      riskPercent: num(body.riskPercent),
      screenshotUrl: body.screenshotUrl ? String(body.screenshotUrl).trim() : null,
      analysis: body.analysis ? String(body.analysis).trim() : null,
      psychology: body.psychology ? String(body.psychology).trim() : null,
      notes: body.notes ? String(body.notes).trim() : null,
      executedAt: body.executedAt ? new Date(body.executedAt) : new Date(),
    },
  });

  return NextResponse.json({ trade });
}

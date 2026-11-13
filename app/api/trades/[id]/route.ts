import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { deriveResult } from "@/lib/trades";

function num(v: unknown): number | null {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.trade.findUnique({ where: { id } });
  if (!existing || existing.userId !== user.id)
    return NextResponse.json({ error: "Trade not found." }, { status: 404 });

  const body = await req.json();
  const netPnl = "netPnl" in body ? num(body.netPnl) : existing.netPnl;
  const exitPrice = "exitPrice" in body ? num(body.exitPrice) : existing.exitPrice;

  const trade = await prisma.trade.update({
    where: { id },
    data: {
      symbol: body.symbol ? String(body.symbol).trim().toUpperCase() : existing.symbol,
      direction: body.direction === "SELL" ? "SELL" : body.direction === "BUY" ? "BUY" : existing.direction,
      entryPrice: "entryPrice" in body ? num(body.entryPrice) ?? existing.entryPrice : existing.entryPrice,
      exitPrice,
      stopLoss: "stopLoss" in body ? num(body.stopLoss) : existing.stopLoss,
      takeProfit: "takeProfit" in body ? num(body.takeProfit) : existing.takeProfit,
      riskReward: "riskReward" in body ? num(body.riskReward) : existing.riskReward,
      netPnl,
      result: deriveResult({ netPnl, exitPrice }),
      timeframe: "timeframe" in body ? body.timeframe || null : existing.timeframe,
      session: "session" in body ? body.session || null : existing.session,
      ictModel: "ictModel" in body ? (body.ictModel ? String(body.ictModel).trim() : null) : existing.ictModel,
      lotSize: "lotSize" in body ? num(body.lotSize) : existing.lotSize,
      riskPercent: "riskPercent" in body ? num(body.riskPercent) : existing.riskPercent,
      screenshotUrl:
        "screenshotUrl" in body ? (body.screenshotUrl ? String(body.screenshotUrl).trim() : null) : existing.screenshotUrl,
      analysis: "analysis" in body ? (body.analysis ? String(body.analysis).trim() : null) : existing.analysis,
      psychology: "psychology" in body ? (body.psychology ? String(body.psychology).trim() : null) : existing.psychology,
      notes: "notes" in body ? (body.notes ? String(body.notes).trim() : null) : existing.notes,
      executedAt: body.executedAt ? new Date(body.executedAt) : existing.executedAt,
    },
  });

  return NextResponse.json({ trade });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.trade.findUnique({ where: { id } });
  if (!existing || existing.userId !== user.id)
    return NextResponse.json({ error: "Trade not found." }, { status: 404 });

  await prisma.trade.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

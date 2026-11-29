import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { computeStats } from '@/lib/trades';
import { accountEmailFor, normalizeCode, type UserStudyState } from '@/lib/user-study/tasks';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const code = normalizeCode(new URL(request.url).searchParams.get('code') ?? '');
  if (!code) {
    return NextResponse.json({ error: 'Participant code is required.' }, { status: 400 });
  }

  const email = accountEmailFor(code);
  const account = await prisma.user.findUnique({ where: { email } });
  const user = await getCurrentUser();

  if (!account || !user || user.email !== email) {
    const state: UserStudyState = {
      authenticated: false,
      email: null,
      fullName: null,
      alias: null,
      role: null,
      tradeCount: 0,
      closedTrades: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      netProfit: 0,
      gradeScore: 0,
      grade: null,
      hasAccount: Boolean(account),
    };
    return NextResponse.json({ state });
  }

  const trades = await prisma.trade.findMany({ where: { userId: user.id } });
  const stats = computeStats(trades);

  const state: UserStudyState = {
    authenticated: true,
    email: user.email,
    fullName: user.fullName,
    alias: user.alias,
    role: user.role,
    tradeCount: stats.total,
    closedTrades: stats.closed,
    wins: stats.wins,
    losses: stats.losses,
    winRate: stats.winRate,
    netProfit: stats.netProfit,
    gradeScore: stats.gradeScore,
    grade: stats.grade,
    hasAccount: true,
  };
  return NextResponse.json({ state });
}

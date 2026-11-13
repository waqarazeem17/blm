import { redirect } from "next/navigation";
import Mt5ConnectionCard from "@/components/dashboard/Mt5ConnectionCard";
import TradesView from "@/components/dashboard/TradesView";
import { prisma } from "@/lib/db";
import { toStatus } from "@/lib/mt5";
import { getCurrentUser } from "@/lib/session";
import { toClientTrade } from "@/lib/types";

export default async function TradesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [trades, mt5] = await Promise.all([
    prisma.trade.findMany({ where: { userId: user.id }, orderBy: { executedAt: "desc" } }),
    prisma.mt5Account.findUnique({ where: { userId: user.id } }),
  ]);
  const status = toStatus(mt5);

  return (
    <div className="space-y-4 p-5 lg:p-7">
      <Mt5ConnectionCard initialStatus={status} />
      <TradesView initialTrades={trades.map(toClientTrade)} />
    </div>
  );
}

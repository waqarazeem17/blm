import { redirect } from "next/navigation";
import AnalyticsView from "@/components/dashboard/AnalyticsView";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { toClientTrade } from "@/lib/types";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const trades = await prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: { executedAt: "asc" },
  });

  return <AnalyticsView trades={trades.map(toClientTrade)} />;
}

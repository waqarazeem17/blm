import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const mt5 = await prisma.mt5Account.findUnique({ where: { userId: user.id } });
  const liveBalance = mt5?.connected ? mt5.balance : undefined;

  return (
    <DashboardShell user={{ fullName: user.fullName, role: user.role }} liveBalance={liveBalance}>
      {children}
    </DashboardShell>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import CommandBar from "@/components/dashboard/CommandBar";
import IconRail from "@/components/dashboard/IconRail";
import RiskCalculatorPanel from "@/components/dashboard/RiskCalculator";
import Ticker from "@/components/ui/Ticker";

type ShellUser = { fullName: string; role: string };

export default function DashboardShell({
  user,
  children,
  liveBalance,
}: {
  user: ShellUser;
  children: ReactNode;
  liveBalance?: number;
}) {
  const [riskOpen, setRiskOpen] = useState(false);

  return (
    <div className="relative flex h-screen overflow-hidden bg-bg">
      <IconRail />
      <div className="flex min-w-0 flex-1 flex-col">
        <CommandBar user={user} onOpenRiskCalc={() => setRiskOpen(true)} />
        <Ticker className="shrink-0 border-b border-line bg-panel/40 xl:hidden" />
        <main className="scroll-terminal relative flex-1 overflow-y-auto">
          <div className="bg-terminal-grid pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative">{children}</div>
        </main>
      </div>
      <RiskCalculatorPanel open={riskOpen} onClose={() => setRiskOpen(false)} defaultBalance={liveBalance} />
    </div>
  );
}

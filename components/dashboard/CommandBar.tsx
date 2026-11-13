"use client";

import { Calculator, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ticker } from "@/lib/content";

const TITLES: Record<string, { title: string; sub: string }> = {
  "/dashboard": { title: "Command Center", sub: "Performance overview" },
  "/trades": { title: "Trade Journal", sub: "Log & review executions" },
  "/analytics": { title: "Analytics", sub: "Edge diagnostics" },
  "/ai-analysis": { title: "AI Insights", sub: "Automated grading" },
  "/resources": { title: "Learning Hub", sub: "Curated lessons" },
  "/forum": { title: "Community Terminal", sub: "Trader intelligence" },
  "/profile": { title: "Personnel Profile", sub: "Identity & security" },
};

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    const raf = requestAnimationFrame(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 1000);
    });
    return () => {
      cancelAnimationFrame(raf);
      if (interval) clearInterval(interval);
    };
  }, []);
  if (!now) return <span className="w-[86px]" />;
  return (
    <span className="font-mono text-xs tabular-nums text-muted">
      {now.toLocaleTimeString("en-GB", { hour12: false })} UTC
    </span>
  );
}

type BarUser = { fullName: string; role: string };

export default function CommandBar({
  user,
  onOpenRiskCalc,
}: {
  user: BarUser;
  onOpenRiskCalc: () => void;
}) {
  const pathname = usePathname();
  const meta =
    TITLES[pathname] ??
    Object.entries(TITLES).find(([k]) => pathname.startsWith(k))?.[1] ??
    { title: "BlackLine Matrix", sub: "" };
  const initial = user.fullName.trim().charAt(0).toUpperCase() || "U";
  const preview = ticker.slice(0, 4);

  return (
    <header className="z-20 flex h-16 shrink-0 items-center gap-4 border-b border-line bg-panel/70 px-4 backdrop-blur lg:px-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2 text-up">
            <span className="dot-ping absolute inset-0" />
            <span className="size-2 rounded-full bg-up" />
          </span>
          <h1 className="truncate font-display text-base font-semibold tracking-tight">{meta.title}</h1>
        </div>
        <p className="truncate text-[11px] tracking-wide text-muted uppercase">{meta.sub}</p>
      </div>

      {/* inline ticker */}
      <div className="ml-2 hidden items-center gap-4 overflow-hidden xl:flex">
        {preview.map((t) => (
          <span key={t.pair} className="flex items-baseline gap-1.5 font-mono text-xs whitespace-nowrap">
            <span className="text-muted">{t.pair}</span>
            <span className={t.up ? "text-up" : "text-down"}>
              {t.up ? "▲" : "▼"} {t.change}
            </span>
          </span>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Search"
          className="hidden h-9 items-center gap-2 rounded-ctl border border-line bg-surface px-3 text-sm text-muted transition-colors hover:border-white/20 hover:text-text md:flex"
        >
          <Search className="size-4" aria-hidden />
          <span className="hidden lg:inline">Search</span>
          <kbd className="ml-1 hidden rounded border border-line px-1.5 font-mono text-[10px] text-muted lg:inline">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenRiskCalc}
          className="flex h-9 items-center gap-2 rounded-ctl border border-accent/40 bg-accent/10 px-3 text-sm font-medium text-accent transition-colors hover:bg-accent/20"
        >
          <Calculator className="size-4" aria-hidden />
          <span className="hidden sm:inline">Risk Calc</span>
        </button>

        <div className="hidden md:block">
          <Clock />
        </div>

        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-ctl border border-line bg-surface py-1 pr-3 pl-1 transition-colors hover:border-accent/40"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-display text-xs font-bold text-white">
            {initial}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-xs font-semibold leading-tight text-text">{user.fullName}</span>
            <span className="block text-[10px] tracking-wide text-muted uppercase">{user.role}</span>
          </span>
        </Link>
      </div>
    </header>
  );
}

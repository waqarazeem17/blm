"use client";

import {
  BarChart3,
  BrainCircuit,
  CandlestickChart,
  GraduationCap,
  LayoutGrid,
  LogOut,
  MessagesSquare,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogoImage } from "@/components/ui/Logo";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/trades", label: "Journal", icon: CandlestickChart },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/ai-analysis", label: "AI Insights", icon: BrainCircuit },
  { href: "/resources", label: "Learn", icon: GraduationCap },
  { href: "/forum", label: "Community", icon: MessagesSquare },
];

function RailButton({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className="group relative flex items-center justify-center"
      aria-label={label}
      aria-current={active ? "page" : undefined}
    >
      {/* active accent bar */}
      <span
        className={`absolute left-0 h-6 w-0.5 rounded-r-full bg-accent transition-all duration-200 ${
          active ? "opacity-100" : "opacity-0 group-hover:opacity-40"
        }`}
      />
      <span
        className={`flex size-11 items-center justify-center rounded-xl border transition-all duration-200 ${
          active
            ? "border-accent/40 bg-accent/15 text-accent shadow-[0_0_18px_-4px_rgba(168,85,247,0.6)]"
            : "border-transparent text-muted hover:border-line hover:bg-white/[.04] hover:text-text"
        }`}
      >
        <Icon className="size-[18px]" aria-hidden />
      </span>
      {/* tooltip */}
      <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-ctl border border-line bg-surface px-2.5 py-1 text-xs font-medium text-text opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 lg:block">
        {label}
      </span>
    </Link>
  );
}

export default function IconRail() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <nav
      aria-label="Primary"
      className="z-30 flex w-[68px] shrink-0 flex-col items-center gap-1 border-r border-line bg-panel/80 py-4 backdrop-blur"
    >
      <Link href="/dashboard" aria-label="BlackLine Matrix — overview" className="mb-3">
        <LogoImage size={38} className="size-10" />
      </Link>

      <div className="my-1 h-px w-8 bg-line" />

      <div className="flex flex-1 flex-col gap-1.5">
        {NAV.map((item) => (
          <RailButton
            key={item.href}
            {...item}
            active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
          />
        ))}
      </div>

      <div className="my-1 h-px w-8 bg-line" />

      <button
        type="button"
        onClick={handleLogout}
        aria-label="Log out"
        className="group relative flex size-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-down/10 hover:text-down"
      >
        <LogOut className="size-[18px]" aria-hidden />
        <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-ctl border border-line bg-surface px-2.5 py-1 text-xs font-medium text-text opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 lg:block">
          Log out
        </span>
      </button>
    </nav>
  );
}

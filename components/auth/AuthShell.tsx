import Link from "next/link";
import Chart from "@/components/ui/Chart";
import Ticker from "@/components/ui/Ticker";
import { brand } from "@/lib/content";

const panelStats = [
  { value: "8,000+", label: "Students trained" },
  { value: "$1.5M+", label: "Community withdrawals" },
];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen grow lg:grid-cols-2">
      {/* Branding panel — collapses to a compact header on mobile */}
      <div className="relative overflow-hidden border-b border-line bg-panel lg:border-r lg:border-b-0">
        <div className="bg-grid bg-grid-fade absolute inset-0" aria-hidden />
        <div className="relative flex h-full flex-col justify-between gap-8 p-6 sm:p-10 lg:p-14">
          <div>
            <Link
              href="/"
              className="font-display text-sm font-bold tracking-[0.18em] whitespace-nowrap"
            >
              {brand.name}
            </Link>
            <p className="mt-4 flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-accent uppercase lg:mt-10">
              <span className="h-px w-8 bg-accent" aria-hidden />
              {brand.eyebrow}
            </p>
          </div>

          <div className="hidden lg:block">
            <Chart compact className="h-auto w-full max-w-md" />
            <div className="mt-10 flex gap-12">
              {panelStats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-mono text-3xl font-medium tracking-tight">{stat.value}</p>
                  <p className="mt-1 text-sm text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden border-t border-line lg:block">
            <Ticker />
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 py-12 sm:p-10 lg:p-14">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}

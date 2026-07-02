import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import Chart from "@/components/ui/Chart";
import { LogoImage } from "@/components/ui/Logo";

const panelStats = [
  { value: "12K+", label: "Trades graded" },
  { value: "A→E", label: "AI grade scale" },
  { value: "99.9%", label: "Uptime" },
];

const perks = [
  "AI grades every trade you log",
  "Risk engine that protects capital first",
  "Verified mentor reviews & community",
];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen grow lg:h-screen lg:grid-cols-2">
      {/* Branding panel — collapses to a compact header on mobile */}
      <div className="relative overflow-hidden border-b border-line bg-panel lg:border-r lg:border-b-0">
        <div className="bg-grid bg-grid-fade absolute inset-0" aria-hidden />
        <div
          className="absolute -top-32 -left-24 h-96 w-96 rounded-full opacity-60 blur-3xl"
          style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.28), transparent)" }}
          aria-hidden
        />
        <div className="relative flex h-full flex-col justify-between gap-8 p-6 sm:p-10 lg:p-12">
          <div>
            <Link
              href="/"
              aria-label="BlackLine Matrix — home"
              className="inline-flex items-center gap-3"
            >
              <LogoImage size={52} className="size-12" priority />
              <span className="text-gradient-brand font-display text-lg font-bold tracking-[0.12em]">
                BLACKLINE MATRIX
              </span>
            </Link>
            <h2 className="mt-8 hidden max-w-md font-display text-2xl font-bold tracking-tight text-balance lg:block xl:text-3xl">
              Where discipline becomes a{" "}
              <span className="text-gradient-brand">measurable edge</span>.
            </h2>
            <ul className="mt-6 hidden max-w-md flex-col gap-2.5 lg:flex">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-3 text-sm text-muted">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden lg:block">
            <div className="rounded-card border border-line bg-bg/40 p-3.5 backdrop-blur-sm">
              <div className="mb-2.5 flex items-center justify-between font-mono text-xs">
                <span className="flex items-center gap-2 text-muted">
                  <span className="size-1.5 animate-glow-pulse rounded-full bg-accent" />
                  AI GRADING · LIVE
                </span>
                <span className="text-accent">Grade A</span>
              </div>
              <Chart compact className="h-auto w-full" />
            </div>
            <div className="mt-6 flex gap-10">
              {panelStats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-mono text-2xl font-medium tracking-tight">{stat.value}</p>
                  <p className="mt-1 text-xs text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Form panel — animated card lives here */}
      <AuthFormPanel>{children}</AuthFormPanel>
    </div>
  );
}

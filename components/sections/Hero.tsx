"use client";

import type { MouseEvent } from "react";
import { useLenis } from "@/components/providers/LenisProvider";
import Button from "@/components/ui/Button";
import Chart from "@/components/ui/Chart";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import Ticker from "@/components/ui/Ticker";
import TiltCard from "@/components/ui/TiltCard";
import { hero, heroBadges } from "@/lib/content";

export default function Hero() {
  const { scrollTo } = useLenis();

  const handleAnchor = (e: MouseEvent, href: string) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    scrollTo(href);
  };

  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid bg-grid-fade absolute inset-0" aria-hidden />
      <div
        className="absolute -top-24 left-1/2 h-72 w-[42rem] max-w-[90%] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.22), transparent)" }}
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pt-32 pb-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8 lg:pt-44 lg:pb-24">
        <RevealGroup>
          <RevealItem>
            <p className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-accent uppercase">
              <span className="h-px w-8 bg-accent" aria-hidden />
              {hero.eyebrow}
            </p>
          </RevealItem>
          <RevealItem>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.05] font-bold tracking-tight text-balance">
              {hero.headline}
            </h1>
          </RevealItem>
          <RevealItem>
            <p className="mt-6 max-w-[58ch] text-muted lg:text-lg">{hero.sub}</p>
          </RevealItem>
          <RevealItem>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" href={hero.primaryCta.href}>
                {hero.primaryCta.label}
              </Button>
              <Button
                size="lg"
                variant="ghost"
                href={hero.secondaryCta.href}
                onClick={(e) => handleAnchor(e, hero.secondaryCta.href)}
              >
                {hero.secondaryCta.label}
              </Button>
            </div>
          </RevealItem>
          <RevealItem>
            <dl className="mt-12 grid max-w-lg grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-8 sm:grid-cols-4">
              {heroBadges.map((b) => (
                <div key={b.label} className="flex flex-col gap-1">
                  <dt className="font-mono text-xl font-medium tracking-tight text-text">
                    {b.value}
                  </dt>
                  <dd className="text-xs text-muted">{b.label}</dd>
                </div>
              ))}
            </dl>
          </RevealItem>
        </RevealGroup>

        <Reveal delay={0.2} className="hidden sm:block">
          <TiltCard className="group relative rounded-card border border-line bg-panel/70 p-5 backdrop-blur-sm transition-colors hover:border-accent/30">
            <span
              className="pointer-events-none absolute -inset-px rounded-card opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(400px circle at 50% 0%, rgba(168,85,247,0.16), transparent 70%)",
              }}
              aria-hidden
            />
            <div className="relative mb-4 flex items-center justify-between font-mono text-xs">
              <span className="flex items-center gap-2 text-muted">
                <span className="size-1.5 animate-glow-pulse rounded-full bg-accent" />
                AI GRADING · LIVE
              </span>
              <span className="flex items-center gap-1.5 text-accent">
                <span className="font-semibold">Grade A</span>
                <span className="text-muted">· Top 8%</span>
              </span>
            </div>
            <Chart className="relative h-auto w-full" />
            <div className="relative mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 font-mono text-xs">
              <div>
                <p className="text-muted">Win rate</p>
                <p className="mt-0.5 text-sm text-text">62.4%</p>
              </div>
              <div>
                <p className="text-muted">Avg R:R</p>
                <p className="mt-0.5 text-sm text-text">2.18</p>
              </div>
              <div>
                <p className="text-muted">Profit factor</p>
                <p className="mt-0.5 text-sm text-text">2.48</p>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </div>

      <div className="relative border-y border-line bg-panel/50">
        <Ticker />
      </div>
    </section>
  );
}

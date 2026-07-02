"use client";

import type { MouseEvent } from "react";
import { useLenis } from "@/components/providers/LenisProvider";
import Button from "@/components/ui/Button";
import Chart from "@/components/ui/Chart";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import Ticker from "@/components/ui/Ticker";
import { hero } from "@/lib/content";

export default function Hero() {
  const { scrollTo } = useLenis();

  const handleContact = (e: MouseEvent) => {
    e.preventDefault();
    scrollTo("#contact");
  };

  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid bg-grid-fade absolute inset-0" aria-hidden />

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
              <Button size="lg" variant="ghost" href={hero.secondaryCta.href} onClick={handleContact}>
                {hero.secondaryCta.label}
              </Button>
            </div>
          </RevealItem>
        </RevealGroup>

        <Reveal delay={0.2} className="hidden sm:block">
          <div className="rounded-card border border-line bg-panel/70 p-5 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between font-mono text-xs">
              <span className="text-muted">BTC/USDT · 4H</span>
              <span className="text-accent">▲ +2.34%</span>
            </div>
            <Chart className="h-auto w-full" />
          </div>
        </Reveal>
      </div>

      <div className="relative border-y border-line bg-panel/50">
        <Ticker />
      </div>
    </section>
  );
}

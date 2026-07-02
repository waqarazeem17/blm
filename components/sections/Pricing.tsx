import { Check } from "lucide-react";
import Button from "@/components/ui/Button";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { pricing } from "@/lib/content";

export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Pricing"
          title="Start free. Go deeper when you're ready."
          sub="No hidden upsells — you always know exactly what you're paying for."
        />

        <RevealGroup className="mt-14 grid gap-6 lg:grid-cols-3">
          {pricing.map((tier) => (
            <RevealItem key={tier.title} className="h-full">
              <div
                className={`relative flex h-full flex-col rounded-card p-7 lg:p-8 ${
                  tier.popular
                    ? "border-2 border-accent bg-panel"
                    : "border border-line bg-panel/50"
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-0.5 font-mono text-[11px] font-medium tracking-wide text-[#052015] uppercase">
                    Most popular
                  </span>
                )}
                <h3 className="font-display text-lg font-semibold">{tier.title}</h3>
                <p className="mt-4 font-mono text-3xl font-medium tracking-tight">
                  {tier.price}
                  {tier.period && (
                    <span className="ml-1 text-sm text-muted">{tier.period}</span>
                  )}
                </p>
                <ul className="mt-7 flex grow flex-col gap-3">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-muted">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={tier.popular ? "accent" : "ghost"}
                  size="lg"
                  href={tier.cta.href}
                  className="mt-8 w-full"
                >
                  {tier.cta.label}
                </Button>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

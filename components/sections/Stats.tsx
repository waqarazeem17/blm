import CountUp from "@/components/ui/CountUp";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { stats } from "@/lib/content";

export default function Stats() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <RevealGroup className="grid grid-cols-2 gap-y-12 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <RevealItem
            key={stat.label}
            className={`flex flex-col gap-2 px-2 sm:px-8 ${
              i > 0 ? "lg:border-l lg:border-line" : ""
            } ${i % 2 === 1 ? "border-l border-line lg:border-l" : ""}`}
          >
            <CountUp
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              decimals={stat.decimals}
              className="font-mono text-4xl font-medium tracking-tight text-text lg:text-5xl"
            />
            <span className="text-sm text-muted">{stat.label}</span>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}

import {
  BarChart3,
  GraduationCap,
  Library,
  NotebookPen,
  ShieldCheck,
  Users,
} from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { services } from "@/lib/content";

const icons: Record<string, typeof Users> = {
  journal: NotebookPen,
  grading: GraduationCap,
  risk: ShieldCheck,
  learning: Library,
  community: Users,
  dashboard: BarChart3,
};

export default function Services() {
  return (
    <section id="features" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Core capabilities"
          title="Built for serious traders"
          sub="Everything BlackLine Matrix ships — purpose-built modules that stack into a single compounding edge."
        />

        <RevealGroup className="mt-14">
          {services.map((service) => {
            const Icon = icons[service.icon];
            return (
              <RevealItem key={service.title}>
                <div className="group grid gap-3 border-b border-line py-7 transition-colors duration-300 first:border-t hover:bg-panel/40 sm:grid-cols-[64px_1fr_auto] sm:items-baseline sm:gap-8 sm:px-4">
                  <span className="font-mono text-sm text-muted/70">{service.index}</span>
                  <div>
                    <h3 className="flex items-center gap-2.5 font-display text-xl font-semibold lg:text-2xl">
                      <Icon className="size-4.5 text-accent" aria-hidden />
                      {service.title}
                    </h3>
                    <p className="mt-2 max-w-[62ch] text-muted">{service.blurb}</p>
                  </div>
                  <span
                    className="hidden font-mono text-base text-muted/50 transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent sm:block"
                    aria-hidden
                  >
                    →
                  </span>
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}

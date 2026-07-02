import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { workflow } from "@/lib/content";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-t border-line bg-panel/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="The workflow"
          title="How traders compound an edge"
          sub="Four repeatable steps. Each cycle sharpens your grade and tightens your risk."
        />

        <RevealGroup className="relative mt-14 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {workflow.map((item) => (
            <RevealItem key={item.step} className="bg-bg">
              <div className="hover-lift group h-full border border-transparent bg-bg p-7 lg:p-9">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-4xl font-medium text-accent/30 transition-colors group-hover:text-accent/60">
                    {item.step}
                  </span>
                  <span className="h-px flex-1 bg-line transition-colors group-hover:bg-accent/30" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-muted">{item.blurb}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

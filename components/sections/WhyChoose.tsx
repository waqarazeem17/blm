import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { whyChoose } from "@/lib/content";

export default function WhyChoose() {
  return (
    <section id="why-choose" className="scroll-mt-24 border-t border-line bg-panel/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Why us"
          title="Why choose BlackLine Matrix"
          sub="Seven reasons serious traders pick our platform over the noise of paid Discords and recycled signal groups."
        />

        {/* 1px gaps over a line-colored background create hairline dividers */}
        <RevealGroup className="mt-14 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {whyChoose.map((item, i) => (
            <RevealItem key={item.title} className="bg-bg">
              <div className="group relative h-full overflow-hidden p-6 transition-colors duration-300 hover:bg-panel lg:p-7">
                <span className="absolute inset-x-0 top-0 h-px scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
                <span className="font-mono text-xs text-muted/60 transition-colors group-hover:text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.blurb}</p>
              </div>
            </RevealItem>
          ))}
          <RevealItem className="bg-bg">
            <div className="bg-grid flex h-full flex-col justify-end p-6 lg:p-7">
              <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                07 reasons —
              </p>
              <p className="mt-2 text-sm text-muted">one goal: your consistency.</p>
            </div>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}

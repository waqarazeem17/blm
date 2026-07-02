import { Check } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { about } from "@/lib/content";

export default function About() {
  return (
    <section id="about" className="scroll-mt-24 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow={about.eyebrow} title={about.title} />
            <Reveal delay={0.1} className="mt-6 flex flex-col gap-5">
              <p className="max-w-prose text-muted">{about.body}</p>
              <p className="max-w-prose text-muted">{about.body2}</p>
              <ul className="mt-2 flex flex-col gap-3">
                {about.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <RevealGroup className="flex flex-col gap-4">
            {about.callouts.map((c) => (
              <RevealItem key={c.title}>
                <div className="hover-lift group rounded-card border border-line bg-panel/50 p-6 lg:p-7">
                  <span className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                    {c.tag}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold">{c.title}</h3>
                  <p className="mt-2 text-sm text-muted">{c.blurb}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}

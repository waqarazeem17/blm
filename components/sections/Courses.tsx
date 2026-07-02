import { Play } from "lucide-react";
import Button from "@/components/ui/Button";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { brand, courses } from "@/lib/content";

// Varied mini chart lines for the four thumbnail placeholders
const THUMB_LINES = [
  "M10 72 L40 64 L65 70 L95 52 L120 58 L150 40 L175 46 L210 28",
  "M10 60 L45 66 L75 48 L100 56 L130 36 L160 44 L190 24 L210 30",
  "M10 76 L35 60 L70 66 L100 44 L125 52 L160 32 L185 38 L210 20",
  "M10 66 L40 72 L70 54 L95 60 L125 40 L155 48 L185 26 L210 34",
];

export default function Courses() {
  return (
    <section id="education" className="scroll-mt-24 border-t border-line bg-panel/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Learn with us"
            title="Our educational content"
            sub={`Hours of free trading education on our YouTube channel (${brand.channel}) — fundamentals, risk and advanced signal play, all open to the community.`}
          />
          <RevealGroup className="shrink-0">
            <RevealItem>
              <Button href={brand.channelUrl} variant="ghost">
                Subscribe now
              </Button>
            </RevealItem>
          </RevealGroup>
        </div>

        <RevealGroup className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, i) => (
            <RevealItem key={course.title}>
              <a
                href={brand.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                <div className="hover-lift bg-grid relative overflow-hidden rounded-card border border-line bg-surface">
                  <svg
                    viewBox="0 0 220 90"
                    className="h-auto w-full"
                    aria-hidden
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d={THUMB_LINES[i % THUMB_LINES.length]}
                      stroke="var(--color-accent)"
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex size-11 items-center justify-center rounded-full border border-line bg-bg/80 backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
                      <Play className="ml-0.5 size-4 text-accent" fill="currentColor" aria-hidden />
                    </span>
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold transition-colors group-hover:text-accent">
                  {course.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-muted">{brand.channel}</p>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

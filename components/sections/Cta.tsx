import Button from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { cta } from "@/lib/content";

export default function Cta() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <Reveal className="relative overflow-hidden rounded-card border border-line bg-panel px-6 py-16 text-center sm:px-12 lg:py-20">
          <div
            className="absolute -top-24 left-1/2 h-72 w-[42rem] max-w-[90%] -translate-x-1/2 rounded-full opacity-70 blur-3xl"
            style={{
              background: "radial-gradient(closest-side, rgba(168,85,247,0.22), transparent)",
            }}
            aria-hidden
          />
          <h2 className="relative font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {cta.title}
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-muted">{cta.sub}</p>
          <div className="relative mt-9 flex flex-wrap justify-center gap-3">
            <Button size="lg" href={cta.primary.href}>
              {cta.primary.label}
            </Button>
            <Button size="lg" variant="ghost" href={cta.secondary.href}>
              {cta.secondary.label}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

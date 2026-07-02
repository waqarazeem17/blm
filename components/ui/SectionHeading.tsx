import { Reveal } from "@/components/ui/Reveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  sub?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "left",
}: SectionHeadingProps) {
  const alignClasses = align === "center" ? "items-center text-center mx-auto" : "";

  return (
    <Reveal className={`flex max-w-2xl flex-col gap-4 ${alignClasses}`}>
      <p className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-accent uppercase">
        <span className="h-px w-8 bg-accent" aria-hidden />
        {eyebrow}
      </p>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {sub && <p className="max-w-prose text-muted">{sub}</p>}
    </Reveal>
  );
}

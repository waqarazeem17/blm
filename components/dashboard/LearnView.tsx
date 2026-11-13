"use client";

import { GraduationCap, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { categoryLabel, LESSON_CATEGORIES, youtubeThumb, type ClientLesson } from "@/lib/lessons";

export default function LearnView({
  initialLessons,
  canPublish,
}: {
  initialLessons: ClientLesson[];
  canPublish: boolean;
}) {
  const [active, setActive] = useState<string>("all");

  const filtered = useMemo(
    () => (active === "all" ? initialLessons : initialLessons.filter((l) => l.category === active)),
    [initialLessons, active]
  );

  return (
    <div className="p-5 lg:p-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Learning Hub</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Mentor-vetted lessons on Smart Money Concepts, ICT, risk and psychology — grouped by
            focus area.
          </p>
        </div>
        {canPublish && (
          <span className="rounded-ctl border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent">
            Mentor · can publish
          </span>
        )}
      </div>

      {/* category filter */}
      <div className="scroll-terminal mt-5 flex gap-1.5 overflow-x-auto pb-1">
        <Chip label="All" active={active === "all"} onClick={() => setActive("all")} />
        {LESSON_CATEGORIES.map((c) => (
          <Chip key={c.value} label={c.label} active={active === c.value} onClick={() => setActive(c.value)} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-card panel-terminal py-16 text-center">
          <GraduationCap className="size-8 text-muted" />
          <p className="max-w-sm text-sm text-muted">
            No lessons published for this category yet. Mentors and admins are continually adding
            curated content.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lesson) => {
            const thumb = youtubeThumb(lesson.youtubeUrl);
            return (
              <a
                key={lesson.id}
                href={lesson.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-card panel-terminal transition-colors hover:border-accent/40"
              >
                <div className="relative aspect-video overflow-hidden bg-surface">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt={lesson.title}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted">
                      <Play className="size-8" />
                    </div>
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex size-12 items-center justify-center rounded-full bg-accent text-white">
                      <Play className="size-5 translate-x-0.5 fill-current" />
                    </span>
                  </span>
                </div>
                <div className="p-4">
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted uppercase">
                    {categoryLabel(lesson.category)}
                  </span>
                  <h3 className="mt-2 font-display text-sm font-semibold leading-snug">{lesson.title}</h3>
                  {lesson.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted">{lesson.description}</p>
                  )}
                  {lesson.playlist && (
                    <p className="mt-2 font-mono text-[11px] text-accent">▸ {lesson.playlist}</p>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-accent/50 bg-accent/15 text-accent"
          : "border-line text-muted hover:border-white/20 hover:text-text"
      }`}
    >
      {label}
    </button>
  );
}

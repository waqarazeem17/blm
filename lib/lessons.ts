export const LESSON_CATEGORIES = [
  { value: "RiskManagement", label: "Risk Management" },
  { value: "SMC", label: "Smart Money Concepts" },
  { value: "ICT", label: "ICT Concepts" },
  { value: "Psychology", label: "Psychology" },
  { value: "PriceAction", label: "Price Action" },
  { value: "MarketStructure", label: "Market Structure" },
  { value: "Beginner", label: "Beginner Lessons" },
] as const;

export function categoryLabel(value: string) {
  return LESSON_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

/** Extract a YouTube video id from common URL shapes. */
export function youtubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
    /(?:youtu\.be\/)([\w-]{11})/,
    /(?:youtube\.com\/embed\/)([\w-]{11})/,
    /(?:youtube\.com\/shorts\/)([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export function youtubeThumb(url: string): string | null {
  const id = youtubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export type ClientLesson = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  youtubeUrl: string;
  playlist: string | null;
  createdAt: string;
};

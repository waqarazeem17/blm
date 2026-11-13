// One-off seed of a few curated Learning Hub lessons.
// Run with: node scripts/seed-lessons.mjs
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const lessons = [
  {
    title: "What Is Market Structure? (Breaks of Structure & Shifts)",
    category: "MarketStructure",
    youtubeUrl: "https://www.youtube.com/watch?v=lIvsN5b1TVw",
    description: "How to read higher highs/lows, break of structure and change of character.",
    playlist: "Market Structure Basics",
  },
  {
    title: "Smart Money Concepts Explained for Beginners",
    category: "SMC",
    youtubeUrl: "https://www.youtube.com/watch?v=4bWLymuu7nc",
    description: "Order blocks, liquidity and imbalance — the core SMC toolkit.",
    playlist: "SMC Foundations",
  },
  {
    title: "ICT Optimal Trade Entry (OTE) Model",
    category: "ICT",
    youtubeUrl: "https://www.youtube.com/watch?v=lXY7iy1cU3g",
    description: "Using fibonacci retracement zones to time institutional entries.",
    playlist: "ICT Concepts",
  },
  {
    title: "Position Sizing & The 1% Risk Rule",
    category: "RiskManagement",
    youtubeUrl: "https://www.youtube.com/watch?v=6khkQdw3xHY",
    description: "Why risk-per-trade discipline is the difference between survival and blow-ups.",
    playlist: "Risk Engine",
  },
  {
    title: "Trading Psychology: Controlling Fear & Greed",
    category: "Psychology",
    youtubeUrl: "https://www.youtube.com/watch?v=n9P5Pig2gMY",
    description: "Building the emotional discipline to follow your system under pressure.",
    playlist: "Mindset",
  },
  {
    title: "Price Action Trading: Candlestick Patterns That Matter",
    category: "PriceAction",
    youtubeUrl: "https://www.youtube.com/watch?v=eynxyoKgpng",
    description: "Reading raw price without indicators — pin bars, engulfings and context.",
    playlist: "Price Action",
  },
  {
    title: "Forex Trading for Complete Beginners",
    category: "Beginner",
    youtubeUrl: "https://www.youtube.com/watch?v=2rEB2eSt2mo",
    description: "Pips, lots, leverage and how the FX market actually works.",
    playlist: "Start Here",
  },
];

async function main() {
  const existing = await prisma.lesson.count();
  if (existing > 0) {
    console.log(`Lessons already present (${existing}); skipping seed.`);
    return;
  }
  await prisma.lesson.createMany({ data: lessons });
  console.log(`Seeded ${lessons.length} lessons.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

export const brand = {
  name: "BLACKLINE MATRIX",
  eyebrow: "THE LAND OF OPPORTUNITIES",
  tagline:
    "Empowering traders worldwide with expert education, premium signals, and community support. Join thousands of successful traders who trust BlackLine Matrix for their trading journey.",
  channel: "@BlackLineMatrix",
  channelUrl: "https://www.youtube.com/@BlackLineMatrix",
};

export const hero = {
  eyebrow: "AI-POWERED TRADING & GRADING",
  headline: "Trade with discipline. Grow with data.",
  sub: "BlackLine Matrix is the all-in-one platform for serious traders — journal every position, let AI grade your edge, manage risk with precision, and learn alongside a verified mentor community.",
  primaryCta: { label: "Get started free", href: "/register" },
  secondaryCta: { label: "Explore features", href: "#features" },
};

export const heroBadges = [
  { value: "12K+", label: "Trades graded" },
  { value: "A→E", label: "AI grading scale" },
  { value: "24/7", label: "Market coverage" },
  { value: "99.9%", label: "Platform uptime" },
];

export const about = {
  eyebrow: "ABOUT THE PLATFORM",
  title: "One platform. Every layer of your edge.",
  body: "Most traders blow accounts not because they lack signals, but because they lack a system. BlackLine Matrix replaces scattered spreadsheets, screenshots and Discord chats with one integrated environment — journal, AI grading, risk controls, learning library and mentor community working together.",
  body2:
    "Built as an academic Final Year Project, then engineered with the rigour of a production trading platform. Premium UX, real authentication, real database, real AI grading — ready for FYP defense and continued production use alike.",
  bullets: [
    "Secure JWT authentication & role-based dashboards",
    "AI grading model trained on professional trade structure",
    "Mentor-curated resources & community forum baked in",
  ],
  callouts: [
    {
      tag: "RISK ENGINE",
      title: "Daily-Loss Circuit Breaker",
      blurb: "Auto-locks new entries once your daily drawdown ceiling is reached.",
    },
    {
      tag: "MENTORSHIP",
      title: "Verified Mentor Reviews",
      blurb: "Submit a trade, get feedback from approved mentors in the community.",
    },
    {
      tag: "ANALYTICS",
      title: "Live Equity Curve",
      blurb: "Every trade reshapes your dashboard in real time — no spreadsheet refresh.",
    },
  ],
};

export type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  note?: string;
};

export const stats: Stat[] = [
  { value: 8000, suffix: "+", label: "Students trained", note: "Successful traders educated" },
  { value: 3500, suffix: "+", label: "VIP members", note: "Active premium subscribers" },
  { value: 1, prefix: "$", suffix: "M+", label: "Community withdrawals", note: "Total profits generated" },
  { value: 5, suffix: "+", label: "Years experience", note: "In financial markets" },
];

// Core capabilities — the platform's purpose-built modules.
export const services = [
  {
    index: "01",
    icon: "journal",
    title: "Trade Journal",
    blurb:
      "Log every entry, exit, R-multiple and screenshot. Build the institutional-grade record that separates pros from gamblers.",
  },
  {
    index: "02",
    icon: "grading",
    title: "AI Performance Grading",
    blurb:
      "Win-rate, average R:R and profit factor are weighted into a transparent A-to-E grade so you always know where you stand.",
  },
  {
    index: "03",
    icon: "risk",
    title: "Risk Management",
    blurb:
      "Position sizing, drawdown alerts and daily-loss circuit breakers built directly into the journal — protect capital first.",
  },
  {
    index: "04",
    icon: "learning",
    title: "Learning Resources",
    blurb:
      "A curated, mentor-vetted library of trade structures, market replays and psychology breakdowns — sorted by skill level.",
  },
  {
    index: "05",
    icon: "community",
    title: "Mentorship & Community",
    blurb:
      "Open forum, mentor reviews and 1-on-1 sessions — graduate from your isolation and trade alongside serious operators.",
  },
  {
    index: "06",
    icon: "dashboard",
    title: "Dashboard & Analytics",
    blurb:
      "Live equity curve, win/loss heatmap, session-of-day distribution and instrument breakdown — every metric a fund tracks.",
  },
];

export const whyChoose = [
  {
    title: "Risk Management Features",
    blurb: "Position sizing, daily-loss caps and drawdown alerts engineered to protect your capital first.",
  },
  {
    title: "Trading Guides",
    blurb: "Structured playbooks for every setup — entries, exits, invalidation and trade management.",
  },
  {
    title: "All Markets & Timeframes",
    blurb: "Crypto, forex, indices, commodities — scalp, swing or position trade on any horizon.",
  },
  {
    title: "Most Trading Pairs Supported",
    blurb: "Coverage across the pairs and instruments that actually matter — no gaps in your edge.",
  },
  {
    title: "Quality Over Quantity",
    blurb: "A-grade setups only. We optimise for win expectancy, not volume of noise.",
  },
  {
    title: "Transparent & Fair Pricing",
    blurb: "No hidden upsells. Clear plans, clear deliverables, clear value at every tier.",
  },
  {
    title: "Perfect for Busy People",
    blurb: "Concise signals and bite-sized education — built for traders with day jobs and tight schedules.",
  },
];

export type PricingTier = {
  title: string;
  price: string;
  period?: string;
  blurb: string;
  popular: boolean;
  features: string[];
  cta: { label: string; href: string };
};

export const pricing: PricingTier[] = [
  {
    title: "Online Classes",
    price: "Custom Pricing",
    blurb: "Live cohort sessions with replays, worksheets and Q&A.",
    popular: false,
    features: [
      "Live weekly classroom sessions",
      "Full session replay library",
      "Structured curriculum & worksheets",
      "Direct Q&A with instructors",
      "Private learner community",
      "Certificate of completion",
    ],
    cta: { label: "Get started", href: "/register" },
  },
  {
    title: "Personal Mentorship",
    price: "Custom Pricing",
    blurb: "1-on-1 mentorship calibrated to your psychology and edge.",
    popular: true,
    features: [
      "Weekly 1-on-1 strategy calls",
      "Personalised growth roadmap",
      "Trade-by-trade journal review",
      "Direct WhatsApp access to mentor",
      "Psychology & discipline coaching",
      "Lifetime access to mentor archive",
    ],
    cta: { label: "Get started", href: "/register" },
  },
  {
    title: "Signals",
    price: "Custom Pricing",
    blurb: "High-conviction setups delivered with full trade context.",
    popular: false,
    features: [
      "Curated high-R signals",
      "Entry, SL and TP levels",
      "Trade thesis & invalidation",
      "Real-time mobile alerts",
      "Weekly market briefings",
      "Performance reporting",
    ],
    cta: { label: "Get started", href: "/register" },
  },
  {
    title: "AI Journaling",
    price: "Custom Pricing",
    blurb: "Automated grading and edge analytics across every trade.",
    popular: false,
    features: [
      "Full journal with screenshots",
      "AI A→E performance grading",
      "Win rate & profit factor stats",
      "Drawdown & risk dashboards",
      "Mentor review handoff",
      "Export & data ownership",
    ],
    cta: { label: "Get started", href: "/register" },
  },
  {
    title: "AI Bots & Automation",
    price: "Custom Pricing",
    blurb: "Hands-free execution, smart alerts and automated journaling.",
    popular: false,
    features: [
      "Auto-execution trade bots",
      "Smart entry & exit alerts",
      "Auto-journaling from MT4/MT5",
      "Custom strategy automations",
      "Multi-broker integrations",
      "Performance bot dashboards",
    ],
    cta: { label: "Get started", href: "/register" },
  },
];

export const courses = [
  { title: "How to start trading" },
  { title: "Risk Management" },
  { title: "Basic Market Structure" },
  { title: "Advance Market Structure" },
  { title: "Dynamic Trading Risk Management" },
  { title: "Live Trading" },
];

export const faq = [
  {
    q: "What is BlackLine Matrix?",
    a: "BlackLine Matrix is an AI-powered trading & grading platform. It combines a structured trade journal, automated performance grading, risk-management tooling, learning resources and a mentor community in one place — built for serious traders who want to compound an edge.",
  },
  {
    q: "How does the AI grading system work?",
    a: "Every trade you log is scored on win-rate, average risk-reward and profit consistency. Those signals are weighted (40% / 30% / 30%) into a transparent A-to-E grade with a personalised roadmap of what to fix next.",
  },
  {
    q: "Is this an FYP / academic project?",
    a: "Yes — BlackLine Matrix was built as a Final Year Project. It is fully functional with authentication, dashboards, journaling, AI grading, community forum and admin panel; the platform is production-ready for demo and continued development.",
  },
  {
    q: "Do you offer mentorship?",
    a: "Mentors can register a dedicated account, publish learning resources, run forum threads and review trader journals. Traders can request feedback directly from the dashboard.",
  },
];

export type Market = { label: string; symbol: string; tvSymbol: string };

export const markets: Market[] = [
  { label: "XAU / USD", symbol: "XAUUSD", tvSymbol: "OANDA:XAUUSD" },
  { label: "BTC / USDT", symbol: "BTCUSDT", tvSymbol: "BINANCE:BTCUSDT" },
  { label: "ETH / USDT", symbol: "ETHUSDT", tvSymbol: "BINANCE:ETHUSDT" },
  { label: "EUR / USD", symbol: "EURUSD", tvSymbol: "OANDA:EURUSD" },
  { label: "NAS100", symbol: "NAS100", tvSymbol: "NASDAQ:NDX" },
];

export const workflow = [
  {
    step: "01",
    title: "Log your trades",
    blurb:
      "Add entries manually or import history. Capture symbol, R:R, emotions and screenshots in seconds.",
  },
  {
    step: "02",
    title: "AI grades performance",
    blurb:
      "Our model fuses win rate, risk-reward and consistency into a transparent A→E grade and growth roadmap.",
  },
  {
    step: "03",
    title: "Refine with mentors",
    blurb:
      "Review AI insights with mentors in the community, fix behavioural leaks, and rerun the cycle.",
  },
  {
    step: "04",
    title: "Scale with confidence",
    blurb:
      "Promote strategies that grade A/B, retire the rest, and trade your edge with institutional discipline.",
  },
];

export const cta = {
  title: "Stop guessing. Start grading.",
  sub: "Join BlackLine Matrix and get your first AI grade today — your edge will never be the same.",
  primary: { label: "Create free account", href: "/register" },
  secondary: { label: "Log in", href: "/login" },
};

export const contact = {
  whatsapp: "+92 322 1461639",
  whatsappUrl: "https://wa.me/923221461639",
};

export const social = [
  { name: "YouTube", handle: "@BlackLineMatrix", href: "https://www.youtube.com/@BlackLineMatrix" },
  { name: "Instagram", handle: "@blacklinematrix", href: "https://www.instagram.com/blacklinematrix" },
  { name: "Facebook", handle: "BlackLine Matrix", href: "https://www.facebook.com/share/18emQU4SJi/" },
  {
    name: "LinkedIn",
    handle: "BlackLine Matrix",
    href: "https://www.linkedin.com/in/muhammad-sami-ullah-92aa2623a",
  },
];

export const legal = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
  { label: "Cookie Policy", href: "#" },
];

export const navLinks = [
  { label: "Features", target: "#features" },
  { label: "Why us", target: "#why-choose" },
  { label: "Impact", target: "#impact" },
  { label: "Education", target: "#education" },
  { label: "Pricing", target: "#pricing" },
  { label: "Workflow", target: "#how-it-works" },
  { label: "Contact", target: "#contact" },
];

export type TickerItem = {
  pair: string;
  price: string;
  change: string;
  up: boolean;
};

export const ticker: TickerItem[] = [
  { pair: "XAU/USD", price: "2,384.60", change: "+0.58%", up: true },
  { pair: "EUR/USD", price: "1.0842", change: "-0.21%", up: false },
  { pair: "GBP/USD", price: "1.2731", change: "+0.34%", up: true },
  { pair: "BTC/USD", price: "67,241.50", change: "+2.34%", up: true },
  { pair: "USD/JPY", price: "157.92", change: "-0.45%", up: false },
  { pair: "ETH/USD", price: "3,482.12", change: "-1.12%", up: false },
  { pair: "NAS100", price: "18,912.08", change: "+0.87%", up: true },
  { pair: "AUD/USD", price: "0.6642", change: "+0.19%", up: true },
];

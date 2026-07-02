export const brand = {
  name: "BLACKLINE MATRIX",
  eyebrow: "THE LAND OF OPPORTUNITIES",
  tagline: "Trading education, premium signals, and a community that wins together.",
  channel: "@BlackLineMatrix",
  channelUrl: "https://www.youtube.com/@BlackLineMatrix",
};

export const hero = {
  eyebrow: brand.eyebrow,
  headline: "Join the Future of Algorithmic Crypto Trading Strategies",
  sub: "Master financial market & crypto trading with expert education, premium signals, and a thriving community. Transform from beginner to profitable trader with BlackLine Matrix.",
  primaryCta: { label: "Get trading signals", href: "/register" },
  secondaryCta: { label: "Contact us", href: "#contact" },
};

export type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
};

export const stats: Stat[] = [
  { value: 8000, suffix: "+", label: "Students trained" },
  { value: 3500, suffix: "+", label: "VIP members" },
  { value: 1.5, prefix: "$", suffix: "M+", decimals: 1, label: "Community withdrawals" },
  { value: 5, suffix: "+", label: "Years experience" },
];

export const services = [
  {
    index: "01",
    icon: "presentation",
    title: "Physical Trading Classes",
    blurb:
      "In-person sessions that take you from candlesticks to full trade execution, with live market walk-throughs and hands-on chart time.",
  },
  {
    index: "02",
    icon: "user-check",
    title: "Personal Mentorship",
    blurb:
      "One-on-one guidance tailored to your goals, schedule, and risk appetite — direct access to a mentor who actually trades.",
  },
  {
    index: "03",
    icon: "radio",
    title: "Premium Trading Signals",
    blurb:
      "High-conviction setups with entries, stops, and targets delivered in real time to the VIP channel — with the reasoning behind every call.",
  },
  {
    index: "04",
    icon: "line-chart",
    title: "Tech Insights & Analysis",
    blurb:
      "Daily market breakdowns, chart studies, and macro context so you always know what's moving and why.",
  },
];

export const whyChoose = [
  {
    title: "Risk Management",
    blurb: "Capital protection comes first — every strategy starts with defined risk.",
  },
  {
    title: "Trading Guides",
    blurb: "Step-by-step playbooks you can reference long after the course ends.",
  },
  {
    title: "All Markets & Timeframes",
    blurb: "From scalps to swing trades, forex to crypto — one framework that transfers.",
  },
  {
    title: "Most Trading Pairs Supported",
    blurb: "Majors, crosses, metals, and the coins that actually move.",
  },
  {
    title: "Quality Over Quantity",
    blurb: "Fewer, better signals. No noise, no spam, no forced trades.",
  },
  {
    title: "Transparent & Fair Pricing",
    blurb: "No hidden upsells — you always know exactly what you're paying for.",
  },
  {
    title: "Perfect for Busy People",
    blurb: "Built for people with jobs — learn and trade on your own schedule.",
  },
];

export type PricingTier = {
  title: string;
  price: string;
  period?: string;
  popular: boolean;
  features: string[];
  cta: { label: string; href: string };
};

export const pricing: PricingTier[] = [
  {
    title: "Physical Classes",
    price: "Contact for pricing",
    popular: false,
    features: [
      "In-person group sessions",
      "Full curriculum, basics to advanced",
      "Live market walk-throughs",
      "Community access included",
    ],
    cta: { label: "Contact us", href: "#contact" },
  },
  {
    title: "Personal Mentorship",
    price: "Custom pricing",
    popular: true,
    features: [
      "Everything in Physical Classes",
      "One-on-one mentor sessions",
      "Personalised trading plan",
      "Direct chat access",
      "Lifetime community access",
    ],
    cta: { label: "Get started", href: "/register" },
  },
  {
    title: "Trading Signals",
    price: "Free",
    period: "/ month",
    popular: false,
    features: [
      "Premium signal channel",
      "Entries, stops & targets",
      "Market updates & analysis",
      "Upgrade anytime",
    ],
    cta: { label: "Join free", href: "/register" },
  },
];

export const courses = [
  { title: "Crypto Trading Fundamentals" },
  { title: "Risk Management Strategies" },
  { title: "Market Analysis Techniques" },
  { title: "Advanced Trading Signals" },
];

export const faq = [
  {
    q: "What makes BlackLine Matrix different?",
    a: "We teach the process, not just the trade. Every signal comes with the reasoning behind it, so you build real skill instead of dependency — backed by a community with $1.5M+ in withdrawals.",
  },
  {
    q: "Do I need prior trading experience?",
    a: "No. Our programs start from absolute fundamentals and build up to advanced strategy — complete beginners are exactly who the curriculum was designed for.",
  },
  {
    q: "How do the signals work?",
    a: "You receive entry, stop-loss, and take-profit levels for each setup in our VIP channel, along with the analysis behind the call. You decide what to act on — always with defined risk.",
  },
  {
    q: "What's the success rate?",
    a: "We don't sell win-rate hype. Our focus is risk-managed consistency — performance is shared transparently inside the community, and no outcome is ever guaranteed.",
  },
  {
    q: "What's your refund policy?",
    a: "Signals are free to join, so you can evaluate us at no cost. Mentorship and class enrolments are handled case-by-case — reach out and we'll make it right.",
  },
  {
    q: "How much capital do I need to start?",
    a: "You can practise on a demo account with nothing. For live trading we recommend starting small — an amount you can afford to learn with — and scaling as your consistency proves out.",
  },
  {
    q: "Do you offer support after the course?",
    a: "Yes. Every student keeps community access after the course ends, and mentorship students get ongoing direct support from their mentor.",
  },
  {
    q: "What markets do you cover?",
    a: "Forex and crypto first, with a framework that transfers to indices, commodities, and metals — all markets, all timeframes.",
  },
];

export const contact = {
  email: "blacklinematrix@gmail.com",
  whatsapp: "+92 322 1461639",
  whatsappUrl: "https://wa.me/923221461639",
  phone: "+92 322 1461639",
};

export const social = [
  { name: "YouTube", handle: "@blacklinematrix", href: "https://www.youtube.com/@BlackLineMatrix" },
  { name: "Instagram", handle: "@blacklinematrix", href: "https://www.instagram.com/blacklinematrix" },
  { name: "Facebook", handle: "@blacklinematrix", href: "https://www.facebook.com/blacklinematrix" },
  { name: "LinkedIn", handle: "@blacklinematrix", href: "https://www.linkedin.com/company/blacklinematrix" },
];

export const legal = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Cookies", href: "#" },
];

export const navLinks = [
  { label: "Services", target: "#services" },
  { label: "Why choose", target: "#why-choose" },
  { label: "Pricing", target: "#pricing" },
  { label: "Courses", target: "#courses" },
  { label: "FAQ", target: "#faq" },
];

export type TickerItem = {
  pair: string;
  price: string;
  change: string;
  up: boolean;
};

export const ticker: TickerItem[] = [
  { pair: "BTC/USDT", price: "67,241.50", change: "+2.34%", up: true },
  { pair: "ETH/USDT", price: "3,482.12", change: "-1.12%", up: false },
  { pair: "XAU/USD", price: "2,384.60", change: "+0.58%", up: true },
  { pair: "EUR/USD", price: "1.0842", change: "-0.21%", up: false },
  { pair: "GBP/USD", price: "1.2731", change: "+0.34%", up: true },
  { pair: "SOL/USDT", price: "148.77", change: "+5.61%", up: true },
  { pair: "US30", price: "39,412.08", change: "+0.87%", up: true },
  { pair: "USD/JPY", price: "157.92", change: "-0.45%", up: false },
];

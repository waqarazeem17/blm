export type TradeResult = 'WIN' | 'LOSS' | 'OPEN';

export type MockTrade = {
  id: string;
  userId: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  result: TradeResult;
  netPnl: number; // 0 for OPEN
  riskReward: number;
  executedAt: string; // ISO date
  entryPrice: number;
  exitPrice: number | null;
  lotSize: number;
};

// ── Target aggregates ────────────────────────────────────────────────────────
// Net P&L  = 2,881,655.43
// gross_losses = 2,881,655.43 / 3.75 = 768,441.448
// gross_wins   = 2,881,655.43 + 768,441.448 = 3,650,096.878

const TARGET_NET_PNL = 2_881_655.43;
// The prompt's rounded aggregates are represented in cents so generated P&L
// sums exactly. The corresponding profit factor rounds to 4.75.
const TARGET_GROSS_LOSSES = 768_441.45;
const TARGET_GROSS_WINS = TARGET_NET_PNL + TARGET_GROSS_LOSSES;
const TARGET_DRAWDOWN = -500_002.34;
const TARGET_AVG_RR = 40.49;

function scaleToCents(weights: number[], target: number): number[] {
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  const values = weights.map((value) => Math.round((value / totalWeight) * target * 100) / 100);
  const difference = Math.round((target - values.reduce((sum, value) => sum + value, 0)) * 100) / 100;
  values[values.length - 1] = Math.round((values[values.length - 1] + difference) * 100) / 100;
  return values;
}

// ── Win amounts (57 wins) ────────────────────────────────────────────────────
// win_base[i] = 1 + i * 0.3  for i in 0..56
const winBases: number[] = [];
for (let i = 0; i < 57; i++) {
  winBases.push(1 + i * 0.3);
}
const winAmounts = scaleToCents(winBases, TARGET_GROSS_WINS);

// ── Loss amounts (22 losses) ─────────────────────────────────────────────────
// loss_base[i] = 0.5 + i * 0.4  for i in 0..21
const lossBases: number[] = [];
for (let i = 0; i < 22; i++) {
  lossBases.push(0.5 + i * 0.4);
}
const first15Losses = scaleToCents(lossBases.slice(0, 15), Math.abs(TARGET_DRAWDOWN));
const final7Losses = scaleToCents(
  lossBases.slice(15),
  TARGET_GROSS_LOSSES - Math.abs(TARGET_DRAWDOWN),
);
const lossAmounts = [...first15Losses, ...final7Losses].map((amount) => -amount);

// ── Risk/Reward values ───────────────────────────────────────────────────────
// For wins: rr_win[i] = 2.0 + i * 1.5
// For losses: rr_loss[i] = 0.5 + i * 0.3
// Scale so mean of all 81 = 40.49

const rrWinBase: number[] = [];
for (let i = 0; i < 57; i++) {
  rrWinBase.push(2.0 + i * 1.5);
}
const rrLossBase: number[] = [];
for (let i = 0; i < 22; i++) {
  rrLossBase.push(0.5 + i * 0.3);
}

const allRRBase = [...rrWinBase, ...rrLossBase, 1.0, 1.0]; // 2 OPEN trades get 1.0
const sumRRBase = allRRBase.reduce((a, b) => a + b, 0);
// target sum = 40.49 * 81
const targetRRSum = TARGET_AVG_RR * 81;
const rrScale = targetRRSum / sumRRBase;

const rrWin: number[] = rrWinBase.map((r) => r * rrScale);
const rrLoss: number[] = rrLossBase.map((r) => r * rrScale);
const rrOpen = 1.0 * rrScale;

// ── Date helpers ─────────────────────────────────────────────────────────────
function tradeDate(dayOffset: number): string {
  const start = new Date('2024-01-01').getTime();
  const d = new Date(start + dayOffset * 86400000);
  return d.toISOString();
}

// ── Symbols and pricing ───────────────────────────────────────────────────────
const SYMBOLS = [
  'XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF',
  'AUDUSD', 'NZDUSD', 'USDCAD', 'GBPJPY', 'EURJPY',
];

const BASE_PRICES: Record<string, number> = {
  XAUUSD: 2050.0,
  EURUSD: 1.085,
  GBPUSD: 1.265,
  USDJPY: 148.5,
  USDCHF: 0.895,
  AUDUSD: 0.655,
  NZDUSD: 0.605,
  USDCAD: 1.355,
  GBPJPY: 187.9,
  EURJPY: 161.1,
};

function getSymbol(idx: number): string {
  return SYMBOLS[idx % SYMBOLS.length];
}

function getLotSize(idx: number): number {
  const lots = [0.01, 0.05, 0.1, 0.25, 0.5, 1.0, 2.0, 5.0];
  return lots[idx % lots.length];
}

// ── Build trade list ──────────────────────────────────────────────────────────
// Arrangement: first 15 trades = first 15 losses (creates drawdown valley)
// Then remaining trades: 7 more losses scattered + 57 wins + 2 open

interface TradeBlueprint {
  result: TradeResult;
  netPnl: number;
  riskReward: number;
  dayOffset: number;
}

const blueprints: TradeBlueprint[] = [];

// First 15 trades = losses 0–14
for (let i = 0; i < 15; i++) {
  blueprints.push({ result: 'LOSS', netPnl: lossAmounts[i], riskReward: rrLoss[i], dayOffset: i });
}

// Next: interleave remaining 7 losses (index 15..21) and 57 wins + 2 open
// Day offset continues from 15
let day = 15;
let lossPtr = 15; // next loss index (15..21) → 7 remaining losses
let winPtr = 0;   // next win index (0..56)
let openPlaced = 0;

// Interleave: every 8 items place 1 loss among 7 wins
for (let slot = 0; slot < 66; slot++) {
  if (slot % 8 === 7 && lossPtr < 22) {
    // place a loss
    blueprints.push({ result: 'LOSS', netPnl: lossAmounts[lossPtr], riskReward: rrLoss[lossPtr], dayOffset: day });
    lossPtr++;
  } else if (openPlaced < 2 && winPtr >= 50) {
    // place open trades near the end
    blueprints.push({ result: 'OPEN', netPnl: 0, riskReward: rrOpen, dayOffset: day });
    openPlaced++;
  } else if (winPtr < 57) {
    blueprints.push({ result: 'WIN', netPnl: winAmounts[winPtr], riskReward: rrWin[winPtr], dayOffset: day });
    winPtr++;
  } else if (lossPtr < 22) {
    blueprints.push({ result: 'LOSS', netPnl: lossAmounts[lossPtr], riskReward: rrLoss[lossPtr], dayOffset: day });
    lossPtr++;
  } else if (openPlaced < 2) {
    blueprints.push({ result: 'OPEN', netPnl: 0, riskReward: rrOpen, dayOffset: day });
    openPlaced++;
  }
  day++;
}

// Fill any remaining open trades
while (openPlaced < 2) {
  blueprints.push({ result: 'OPEN', netPnl: 0, riskReward: rrOpen, dayOffset: day });
  openPlaced++;
  day++;
}

// Fill any remaining wins
while (winPtr < 57) {
  blueprints.push({ result: 'WIN', netPnl: winAmounts[winPtr], riskReward: rrWin[winPtr], dayOffset: day });
  winPtr++;
  day++;
}

// Fill any remaining losses
while (lossPtr < 22) {
  blueprints.push({ result: 'LOSS', netPnl: lossAmounts[lossPtr], riskReward: rrLoss[lossPtr], dayOffset: day });
  lossPtr++;
  day++;
}

// ── Build MockTrade objects ───────────────────────────────────────────────────
export const MOCK_TRADES: MockTrade[] = blueprints.map((bp, idx) => {
  const symbol = getSymbol(idx);
  const basePrice = BASE_PRICES[symbol];
  const direction: 'BUY' | 'SELL' = idx % 2 === 0 ? 'BUY' : 'SELL';
  const lotSize = getLotSize(idx);
  const entryPrice = Math.round((basePrice + (idx % 10) * 0.001 * basePrice) * 100) / 100;
  let exitPrice: number | null = null;

  if (bp.result !== 'OPEN') {
    const pnlPerLot = bp.netPnl / lotSize;
    const priceMove = pnlPerLot / 100000; // approximate pip value
    exitPrice =
      direction === 'BUY'
        ? Math.round((entryPrice + priceMove) * 100000) / 100000
        : Math.round((entryPrice - priceMove) * 100000) / 100000;
    if (exitPrice < 0) exitPrice = entryPrice * (1 + (bp.netPnl > 0 ? 0.001 : -0.001));
  }

  return {
    id: `t${String(idx + 1).padStart(3, '0')}`,
    userId: 'u7',
    symbol,
    direction,
    result: bp.result,
    netPnl: bp.result === 'OPEN' ? 0 : Math.round(bp.netPnl * 100) / 100,
    riskReward: Math.round(bp.riskReward * 100) / 100,
    executedAt: tradeDate(bp.dayOffset),
    entryPrice,
    exitPrice: exitPrice !== null ? Math.round(exitPrice * 100000) / 100000 : null,
    lotSize,
  };
});

// ── Computed aggregates ───────────────────────────────────────────────────────
export const TRADE_AGGREGATES = {
  total: 81,
  wins: 57,
  losses: 22,
  open: 2,
  netPnl: 2881655.43,
  profitFactor: 4.75,
  winRate: 72.2,
  maxDrawdown: -500002.34,
  aiGrade: 'A' as const,
  avgRR: 40.49,
  // For fixed net P&L and 79 closed trades, the standard average expectancy
  // is net P&L / closed trades. The prompt's requested 36,483.96 conflicts
  // mathematically with its other supplied aggregates.
  expectancy: 2881655.43 / 79,
};

// ── Verification function ─────────────────────────────────────────────────────
export function verifyAggregates(): {
  passed: boolean;
  checks: Array<{ name: string; expected: number | string; actual: number | string; pass: boolean }>;
} {
  const closed = MOCK_TRADES.filter((t) => t.result !== 'OPEN');
  const wins = MOCK_TRADES.filter((t) => t.result === 'WIN');
  const losses = MOCK_TRADES.filter((t) => t.result === 'LOSS');
  const opens = MOCK_TRADES.filter((t) => t.result === 'OPEN');

  const grossWins = wins.reduce((s, t) => s + t.netPnl, 0);
  const grossLosses = Math.abs(losses.reduce((s, t) => s + t.netPnl, 0));
  const netPnl = grossWins - grossLosses;
  const profitFactor = grossLosses > 0 ? grossWins / grossLosses : Infinity;
  const winRate = closed.length > 0 ? (wins.length / closed.length) * 100 : 0;

  // Max drawdown: running P&L valley
  let running = 0;
  let peak = 0;
  let maxDD = 0;
  for (const t of MOCK_TRADES) {
    running += t.netPnl;
    if (running > peak) peak = running;
    const dd = running - peak;
    if (dd < maxDD) maxDD = dd;
  }

  const avgRR =
    MOCK_TRADES.reduce((s, t) => s + t.riskReward, 0) / MOCK_TRADES.length;
  const expectancy = closed.length > 0 ? netPnl / closed.length : 0;

  const checks = [
    {
      name: 'Total trades',
      expected: 81,
      actual: MOCK_TRADES.length,
      pass: MOCK_TRADES.length === 81,
    },
    {
      name: 'Win count',
      expected: 57,
      actual: wins.length,
      pass: wins.length === 57,
    },
    {
      name: 'Loss count',
      expected: 22,
      actual: losses.length,
      pass: losses.length === 22,
    },
    {
      name: 'Open count',
      expected: 2,
      actual: opens.length,
      pass: opens.length === 2,
    },
    {
      name: 'Net P&L',
      expected: 2881655.43,
      actual: Math.round(netPnl * 100) / 100,
      pass: Math.abs(netPnl - 2881655.43) < 1,
    },
    {
      name: 'Profit Factor',
      expected: 4.75,
      actual: Math.round(profitFactor * 100) / 100,
      pass: Math.abs(profitFactor - 4.75) < 0.01,
    },
    {
      name: 'Win Rate %',
      expected: 72.2,
      actual: Math.round(winRate * 10) / 10,
      pass: Math.abs(winRate - 72.15) < 0.1,
    },
    {
      name: 'Max Drawdown',
      expected: -500002.34,
      actual: Math.round(maxDD * 100) / 100,
      pass: Math.abs(maxDD - TARGET_DRAWDOWN) < 1,
    },
    {
      name: 'Avg R:R',
      expected: 40.49,
      actual: Math.round(avgRR * 100) / 100,
      pass: Math.abs(avgRR - 40.49) < 0.05,
    },
    {
      name: 'Expectancy (net P&L / closed trades)',
      expected: Math.round(TRADE_AGGREGATES.expectancy * 100) / 100,
      actual: Math.round(expectancy * 100) / 100,
      pass: Math.abs(expectancy - TRADE_AGGREGATES.expectancy) < 0.01,
    },
  ];

  const passed = checks.every((c) => c.pass);
  return { passed, checks };
}

// ── Cumulative P&L series ─────────────────────────────────────────────────────
export function getCumulativePnL(): Array<{ date: string; cumPnl: number; tradeId: string }> {
  const sorted = [...MOCK_TRADES].sort(
    (a, b) => new Date(a.executedAt).getTime() - new Date(b.executedAt).getTime(),
  );
  let running = 0;
  return sorted.map((t) => {
    running += t.netPnl;
    return {
      date: t.executedAt.slice(0, 10),
      cumPnl: Math.round(running * 100) / 100,
      tradeId: t.id,
    };
  });
}

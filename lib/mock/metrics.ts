export const METRICS = {
  totalUsers: {
    label: 'Total Users',
    legacy: 'Platform Users / Nodes',
    description: 'Total registered user accounts on the platform.',
    timeWindow: 'All time',
  },
  totalTrades: {
    label: 'Total Trades',
    legacy: 'Trade Volume / Network Activity',
    description: 'Total number of trade records in the system.',
    timeWindow: 'All time',
  },
  tradesInRange: {
    label: 'Trades in range',
    legacy: null,
    description: 'Trade records inside the selected time window and trader scope.',
    timeWindow: 'Selected range',
  },
  forumThreads: {
    label: 'Active Forum Threads (24h)',
    legacy: 'Forum Pulse / Signal Pulse',
    description: 'Forum threads with activity in the last 24 hours.',
    timeWindow: 'Last 24h',
  },
  pendingReviews: {
    label: 'Pending Reviews',
    legacy: 'Pending Ease',
    description: 'User accounts awaiting admin review or approval.',
    timeWindow: 'Current',
  },
  winRate: {
    label: 'Win Rate',
    legacy: null,
    description:
      'Percentage of closed trades that were profitable. Formula: wins / (wins + losses) × 100.',
  },
  avgRR: {
    label: 'Avg R:R',
    legacy: null,
    description:
      'Average Risk-to-Reward ratio. For each unit risked, how much was earned on average.',
  },
  netPnl: {
    label: 'Net P&L',
    legacy: null,
    description: 'Total profit and loss across all closed trades.',
  },
  profitFactor: {
    label: 'Profit Factor',
    legacy: null,
    description:
      'Gross profits divided by gross losses. Values above 1 indicate overall profitability.',
  },
  expectancy: {
    label: 'Expectancy',
    legacy: null,
    description:
      'Expected average profit per trade. Formula: (Win% × Avg Win) − (Loss% × Avg Loss).',
  },
  maxDrawdown: {
    label: 'Max Drawdown',
    legacy: null,
    description:
      'Largest peak-to-trough decline in cumulative P&L. Shows worst-case consecutive loss scenario.',
  },
  aiGrade: {
    label: 'AI Grade',
    legacy: null,
    description:
      'AI-computed performance grade (A–E) based on win rate, risk management, and trading consistency.',
  },
} as const;

export type MetricKey = keyof typeof METRICS;

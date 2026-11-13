'use client';

import { useMemo, useState } from 'react';
import { AreaChart, BarChart } from '@/components/ui/charts';
import { METRICS } from '@/lib/mock/metrics';
import type { MockTrade } from '@/lib/mock/trades';

type AnalyticsTrade = MockTrade;
const cash = (value: number) => `${value < 0 ? 'Ã¢Ë†â€™' : '+'}$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const round2 = (value: number) => Math.round(value * 100) / 100;

function calculateDrawdown(trades: AnalyticsTrade[]) {
  let running = 0;
  let peak = 0;
  let max = 0;
  for (const trade of trades) {
    running += trade.netPnl;
    peak = Math.max(peak, running);
    max = Math.min(max, running - peak);
  }
  return max;
}

function ChartTable({ title, headers, rows }: { title: string; headers: string[]; rows: Array<Array<string | number>> }) {
  return <table className="mt-3 w-full text-left text-xs"><caption className="sr-only">{title}</caption><thead><tr>{headers.map((header) => <th key={header} scope="col" className="border-b border-[#303550] px-2 py-2 text-slate-400">{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, cell) => <td key={cell} className="border-b border-[#23274A] px-2 py-2 font-mono text-slate-300">{value}</td>)}</tr>)}</tbody></table>;
}

export default function AnalyticsView({ trades, traders }: { trades: MockTrade[]; traders: Array<{ id: string; name: string }> }) {
  const [range, setRange] = useState<'all' | '30d' | '7d'>('all');
  const [traderId, setTraderId] = useState('all');
  const [tableMode, setTableMode] = useState<Record<string, boolean>>({});

  const filteredTrades = useMemo(() => {
    const latest = Math.max(...trades.map((trade) => new Date(trade.executedAt).getTime()), 0);
    const span = range === '7d' ? 7 : range === '30d' ? 30 : Infinity;
    return trades.filter((trade) => {
      const inTrader = traderId === 'all' || trade.userId === traderId;
      const inRange = span === Infinity || new Date(trade.executedAt).getTime() >= latest - span * 86_400_000;
      return inTrader && inRange;
    }).sort((a, b) => new Date(a.executedAt).getTime() - new Date(b.executedAt).getTime());
  }, [range, traderId, trades]);

  const closed = filteredTrades.filter((trade) => trade.result !== 'OPEN');
  const wins = filteredTrades.filter((trade) => trade.result === 'WIN');
  const losses = filteredTrades.filter((trade) => trade.result === 'LOSS');
  const open = filteredTrades.filter((trade) => trade.result === 'OPEN');
  const grossWins = wins.reduce((sum, trade) => sum + trade.netPnl, 0);
  const grossLosses = Math.abs(losses.reduce((sum, trade) => sum + trade.netPnl, 0));
  const netPnl = filteredTrades.reduce((sum, trade) => sum + trade.netPnl, 0);
  const winRate = closed.length ? wins.length / closed.length * 100 : 0;
  const avgRR = filteredTrades.length ? filteredTrades.reduce((sum, trade) => sum + trade.riskReward, 0) / filteredTrades.length : 0;
  const profitFactor = grossLosses ? grossWins / grossLosses : 0;
  const expectancy = closed.length ? netPnl / closed.length : 0;
  const drawdown = calculateDrawdown(filteredTrades);
  const grade = winRate >= 70 && profitFactor >= 4 && avgRR >= 2 ? 'A' : winRate >= 55 ? 'B' : 'C';
  const equity = filteredTrades.reduce<Array<{ id: string; value: number; date: string }>>((series, trade) => {
    const previous = series[series.length - 1]?.value ?? 0;
    series.push({ id: trade.id, value: round2(previous + trade.netPnl), date: trade.executedAt.slice(0, 10) });
    return series;
  }, []);
  const rrData = filteredTrades.map((trade) => ({ label: trade.id, value: trade.riskReward }));
  const toggleTable = (key: string) => setTableMode((current) => ({ ...current, [key]: !current[key] }));

  const metrics = [
    { key: 'trades', label: METRICS.tradesInRange.label, value: String(filteredTrades.length), detail: METRICS.tradesInRange.description, formula: 'Count of included trade records.' },
    { key: 'winRate', label: METRICS.winRate.label, value: `${round2(winRate).toFixed(1)}%`, detail: METRICS.winRate.description, formula: 'Wins ÃƒÂ· (wins + losses) Ãƒâ€” 100; open trades are excluded.' },
    { key: 'avgRR', label: METRICS.avgRR.label, value: `1:${round2(avgRR).toFixed(2)}`, detail: METRICS.avgRR.description, formula: 'Mean reward-to-risk ratio across included records.' },
    { key: 'netPnl', label: METRICS.netPnl.label, value: cash(netPnl), detail: METRICS.netPnl.description, formula: 'Sum of included trade P&L.' },
    { key: 'profitFactor', label: METRICS.profitFactor.label, value: round2(profitFactor).toFixed(2), detail: METRICS.profitFactor.description, formula: 'Gross profits ÃƒÂ· absolute gross losses.' },
    { key: 'expectancy', label: METRICS.expectancy.label, value: cash(expectancy), detail: METRICS.expectancy.description, formula: 'Net P&L ÃƒÂ· closed trade count for this deterministic seed.' },
    { key: 'maxDrawdown', label: METRICS.maxDrawdown.label, value: cash(drawdown), detail: METRICS.maxDrawdown.description, formula: 'Largest peak-to-trough drop in the selected trade sequence.' },
    { key: 'aiGrade', label: METRICS.aiGrade.label, value: grade, detail: METRICS.aiGrade.description, formula: 'Prototype grade uses displayed win rate, profit factor and average R:R.' },
  ];

  const winSegments = [
    { label: 'Wins', value: wins.length, color: '#10B981' },
    { label: 'Losses', value: losses.length, color: '#EF4444' },
    { label: 'Open', value: open.length, color: '#A3A8C7' },
  ];
  const totalSegment = winSegments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  let offset = 0;

  return <div className="space-y-4">
    <section className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Performance</p><h2 className="font-display text-2xl font-bold">Analytics</h2><p className="mt-1 text-xs text-slate-400">Demo seed metrics Ã‚Â· All values are derived from the selected data.</p></div><div className="flex flex-wrap gap-2"><label className="sr-only" htmlFor="analytics-range">Time range</label><select id="analytics-range" value={range} onChange={(event) => setRange(event.target.value as typeof range)} className="min-h-11 rounded-xl border border-[#303550] bg-[#12152A] px-3 text-xs text-slate-200"><option value="all">All time</option><option value="30d">30 days</option><option value="7d">7 days</option></select><label className="sr-only" htmlFor="analytics-trader">Trader</label><select id="analytics-trader" value={traderId} onChange={(event) => setTraderId(event.target.value)} className="min-h-11 max-w-[220px] rounded-xl border border-[#303550] bg-[#12152A] px-3 text-xs text-slate-200"><option value="all">All traders</option>{traders.map((trader) => <option key={trader.id} value={trader.id}>{trader.name}</option>)}</select></div></section>
    <section aria-label="Analytics metrics" className="grid grid-cols-2 gap-2 sm:grid-cols-4 2xl:grid-cols-8">{metrics.map((metric) => <article key={metric.key} title={`${metric.detail} ${metric.formula}`} className="min-h-[86px] rounded-xl border border-[#23274A] bg-[#12152A] px-3 py-2.5"><div className="flex items-center gap-1 text-xs font-medium text-slate-400"><span>{metric.label}</span><span title={`${metric.detail} ${metric.formula}`} aria-label={`${metric.label} definition: ${metric.detail} ${metric.formula}`} className="cursor-help text-indigo-300">Ã¢â€œËœ</span></div><div className="mt-2 truncate font-display text-lg font-semibold" title={metric.value}>{metric.value}</div></article>)}</section>

    <section className="grid gap-3 xl:grid-cols-2">
      <div className="grid gap-3 md:grid-cols-2">
        <article className="min-h-[250px] rounded-xl border border-[#23274A] bg-[#12152A] p-4"><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Win-rate distribution</h3><p className="mt-1 text-xs text-slate-400">Closed outcomes Ã‚Â· {closed.length} trades</p></div><button type="button" onClick={() => toggleTable('donut')} aria-pressed={!!tableMode.donut} className="min-h-11 rounded-lg px-2 text-xs text-indigo-200 hover:bg-white/5">{tableMode.donut ? 'View chart' : 'View as table'}</button></div>{tableMode.donut ? <ChartTable title="Win rate distribution" headers={['Outcome', 'Count']} rows={winSegments.map((segment) => [segment.label, segment.value])}/> : <div role="img" aria-label={`${wins.length} wins, ${losses.length} losses, ${open.length} open trades`} className="mt-3 flex items-center justify-center gap-5"><svg viewBox="0 0 120 120" className="size-32 -rotate-90" aria-hidden="true"><circle cx="60" cy="60" r="42" fill="none" stroke="#252A42" strokeWidth="14"/>{winSegments.map((segment) => { const dash = segment.value / totalSegment * 264; const circle = <circle key={segment.label} cx="60" cy="60" r="42" fill="none" stroke={segment.color} strokeWidth="14" strokeDasharray={`${dash} ${264 - dash}`} strokeDashoffset={-offset}/>; offset += dash; return circle; })}</svg><div className="space-y-2 text-xs">{winSegments.map((segment) => <div key={segment.label} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ backgroundColor: segment.color }} aria-hidden="true"/><span>{segment.label}: {segment.value}</span></div>)}<div className="pt-1 font-semibold text-slate-200">{round2(winRate).toFixed(1)}% win rate</div></div></div>}</article>
        <article className="min-h-[250px] rounded-xl border border-[#23274A] bg-[#12152A] p-4"><div><h3 className="text-sm font-semibold">AI performance grade</h3><p className="mt-1 text-xs text-slate-400">Factors shown for administrator review</p></div><div className="mt-4 flex items-center gap-4"><div className="grid size-[76px] shrink-0 place-items-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10 font-display text-4xl font-bold text-emerald-200">{grade}</div><p className="text-xs leading-relaxed text-slate-300">The demo grade is {grade} because this data clears the prototype thresholds for win rate, profit factor and average reward-to-risk. Review each factor before using a grade in a real decision.</p></div><div className="mt-4 space-y-3 text-xs"><div><div className="mb-1 flex justify-between"><span>Win rate</span><span>{round2(winRate).toFixed(1)}% Ã‚Â· target 70%</span></div><div className="h-1.5 rounded-full bg-[#252A42]"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.min(100, winRate)}%` }}/></div></div><div className="flex justify-between text-slate-400"><span>Profit factor</span><span className="text-slate-200">{round2(profitFactor).toFixed(2)} Ã‚Â· target 4.0</span></div><div className="flex justify-between text-slate-400"><span>Avg R:R</span><span className="text-slate-200">1:{round2(avgRR).toFixed(2)} Ã‚Â· target 2.0</span></div></div></article>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <article className="min-h-[250px] rounded-xl border border-[#23274A] bg-[#12152A] p-4"><div className="flex items-center justify-between gap-2"><div><h3 className="text-sm font-semibold">Cumulative P&amp;L</h3><p className="mt-1 text-xs text-slate-400">Trade sequence Ã‚Â· {equity.length} records</p></div><button type="button" onClick={() => toggleTable('equity')} aria-pressed={!!tableMode.equity} className="min-h-11 rounded-lg px-2 text-xs text-indigo-200 hover:bg-white/5">{tableMode.equity ? 'View chart' : 'View as table'}</button></div>{tableMode.equity ? <ChartTable title="Cumulative P&L by trade" headers={['Trade', 'Date', 'Cumulative P&L']} rows={equity.map((point) => [point.id, point.date, cash(point.value)])}/> : <div role="img" aria-label={`Equity curve ends at ${cash(equity.at(-1)?.value ?? 0)} across ${equity.length} trades`} className="mt-3"><AreaChart data={equity.map((point) => point.value)} height={190} color="#818CF8"/></div>}</article>
        <article className="min-h-[250px] rounded-xl border border-[#23274A] bg-[#12152A] p-4"><div className="flex items-center justify-between gap-2"><div><h3 className="text-sm font-semibold">Risk-to-reward per trade</h3><p className="mt-1 text-xs text-slate-400">Average reward for each risk unit</p></div><button type="button" onClick={() => toggleTable('rr')} aria-pressed={!!tableMode.rr} className="min-h-11 rounded-lg px-2 text-xs text-indigo-200 hover:bg-white/5">{tableMode.rr ? 'View chart' : 'View as table'}</button></div>{tableMode.rr ? <ChartTable title="Risk-to-reward values" headers={['Trade', 'R:R']} rows={rrData.map((point) => [point.label ?? '', `1:${round2(point.value).toFixed(2)}`])}/> : <div role="img" aria-label={`Risk-to-reward values for ${rrData.length} trades; average 1 to ${round2(avgRR).toFixed(2)}`} className="mt-3"><BarChart data={rrData} height={190} colorPos="#818CF8"/></div>}</article>
      </div>
    </section>
    {filteredTrades.length === 0 && <div className="rounded-xl border border-dashed border-[#343958] p-6 text-center text-sm text-slate-400">No trades match this range and trader. Choose another filter.</div>}
  </div>;
}

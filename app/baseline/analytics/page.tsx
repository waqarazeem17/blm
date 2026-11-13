'use client';

import { useState } from 'react';
import { AreaChart, BarChart } from '@/components/ui/charts';
import { getCumulativePnL, MOCK_TRADES } from '@/lib/mock/trades';

const money = (value: number) => `${value < 0 ? '-' : '+'}$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BaselineAnalyticsPage() {
  const [range, setRange] = useState('All time');
  const kpis = [
    ['Trades in range', '81'], ['Win rate', '72.2%'], ['Avg R:R', '1:40.49'], ['Net P&L', money(2881655.43)],
    ['Profit factor', '4.75'], ['Expectancy', '+$36,483.96'], ['Max drawdown', `${money(-500002.34)} (-15.4%)`], ['AI Grade', 'A'],
  ];
  const equity = getCumulativePnL().map((item) => item.cumPnl);
  const winRate = Math.round((57 / 79) * 1000) / 10;
  return <div className="space-y-5">
    <section className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-3xl font-bold">Analytics Dashboard</h1><div className="mt-2 inline-flex rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-indigo-200">ADMIN · ALL TRADERS</div></div><select value={range} onChange={(event) => setRange(event.target.value)} className="rounded-lg border border-[#30334D] bg-[#12152A] px-4 py-2.5 text-sm text-slate-200"><option>All time</option><option>30 days</option><option>7 days</option></select></section>
    <section className="grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-8">{kpis.map(([label, value]) => <div key={label} className="rounded-xl border border-[#23274A] bg-[#12152A] p-4"><div className="min-h-8 text-[10px] font-semibold uppercase tracking-[.08em] text-slate-500">{label}</div><div className="mt-1 font-display text-xl font-bold">{value}</div></div>)}</section>
    <section className="grid gap-4 xl:grid-cols-2">
      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-sm font-semibold">Win-rate Distribution</h2><div className="mt-4 flex items-center gap-4"><svg viewBox="0 0 120 120" className="size-28 -rotate-90"><circle cx="60" cy="60" r="42" fill="none" stroke="#29304a" strokeWidth="14"/><circle cx="60" cy="60" r="42" fill="none" stroke="#10B981" strokeWidth="14" strokeDasharray="190 264"/><circle cx="60" cy="60" r="42" fill="none" stroke="#EF4444" strokeWidth="14" strokeDasharray="73 264" strokeDashoffset="-190"/></svg><div className="space-y-2 text-xs"><div className="text-emerald-300">● 57 Wins</div><div className="text-rose-300">● 22 Losses</div><div className="text-slate-500">● 2 Open</div><div className="pt-1 text-[10px] text-slate-500">{winRate}% win rate</div></div></div></article>
        <article className="rounded-xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-sm font-semibold">AI Performance Grade</h2><div className="mt-5 flex items-center gap-4"><div className="grid size-20 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 font-display text-4xl font-bold text-emerald-300">A</div><div><div className="text-xs text-slate-300">Performance Grade</div><div className="mt-2 text-[10px] text-slate-500">Based on platform metrics</div></div></div><div className="mt-4 space-y-3 text-[10px] text-slate-500"><div>Win Rate <span className="float-right text-slate-300">72.2%</span></div><div>Risk-to-Reward <span className="float-right text-slate-300">1:40.49</span></div><div>Profit Factor <span className="float-right text-slate-300">4.75</span></div></div></article>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-sm font-semibold">Cumulative P&L</h2><div className="mt-4"><AreaChart data={equity} height={215} color="#6366F1" /></div><div className="mt-2 text-[10px] text-slate-500">Trade sequence · All time</div></article>
        <article className="h-[320px] overflow-hidden rounded-xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-sm font-semibold">Risk-to-Reward per Trade</h2><div className="mt-4"><BarChart data={MOCK_TRADES.slice(0, 30).map((trade) => ({ label: trade.id, value: trade.riskReward }))} height={250} colorPos="#6366F1" /></div><div className="mt-2 text-[10px] text-slate-500">Trade number → Risk-to-Reward</div></article>
      </div>
    </section>
    <section className="mt-24 rounded-xl border border-[#23274A] bg-[#101222] p-5"><h2 className="text-xs font-semibold uppercase tracking-[.16em] text-slate-500">System Sentinel</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="flex justify-between text-xs text-slate-500"><span>Database Node</span><span className="text-emerald-300">Operational</span></div><div className="flex justify-between text-xs text-slate-500"><span>API Interface</span><span className="text-emerald-300">Operational</span></div></div></section>
  </div>;
}

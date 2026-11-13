'use client';

import Link from 'next/link';
import { ArrowUpRight, Check, FileText, Lightbulb, MessageSquare, Users } from 'lucide-react';
import { useAdminStore } from '@/lib/store/adminStore';
import { MOCK_TRADES } from '@/lib/mock/trades';

const onboardingIds = ['u3', 'u1', 'u2', 'u5', 'u6'];
const actions = [
  { title: 'User Ops', icon: Users, href: '/baseline/admin' },
  { title: 'Library', icon: FileText, href: '/baseline/content' },
  { title: 'Mod Desk', icon: MessageSquare, href: '/baseline/forum' },
  { title: 'Intelligence', icon: Lightbulb, href: '/baseline/analytics' },
];

export default function BaselineDashboardPage() {
  const { state } = useAdminStore();
  const recent = onboardingIds.map((id) => state.users.find((user) => user.id === id)).filter((user) => user && user.status !== 'LOCKED');
  const kpis = [
    ['PLATFORM USERS', '53', '53 Active'],
    ['TRADE VOLUME', String(MOCK_TRADES.length), 'All Nodes'],
    ['FORUM PULSE', '0', 'Network Signal'],
    ['PENDING EASE', '0', 'Needs Review'],
  ];

  return <div className="space-y-7">
    <section className="flex flex-wrap items-end justify-between gap-4">
      <div><div className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">Mission Control</div><h1 className="font-display text-3xl font-bold">Command Center</h1><p className="mt-2 max-w-2xl text-sm text-slate-400">Platform-wide administrative controls and operational oversight</p></div>
      <div className="flex gap-3"><Link href="/baseline/admin" className="rounded-lg border border-[#30334D] px-4 py-2.5 text-sm text-slate-200">Profile</Link><Link href="/baseline/admin" className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white">Manage Fleet</Link></div>
    </section>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map(([label, value, foot]) => <div key={label} className="rounded-xl border border-[#23274A] bg-[#12152A] p-5"><div className="text-[11px] font-semibold tracking-[.14em] text-slate-500">{label}</div><div className="mt-3 font-display text-3xl font-bold">{value}</div><div className="mt-1 text-xs text-emerald-300">{foot}</div></div>)}
    </section>
    <div className="grid gap-5 xl:grid-cols-[1.55fr_.9fr]">
      <section className="overflow-hidden rounded-xl border border-[#23274A] bg-[#12152A]">
        <div className="flex items-center justify-between border-b border-[#23274A] px-5 py-4"><div><h2 className="font-semibold">Recent Onboarding</h2><p className="mt-1 text-xs text-slate-500">Latest nodes joining the network</p></div><Link href="/baseline/admin" className="text-xs text-indigo-300">View All Nodes <ArrowUpRight className="ml-1 inline size-3" /></Link></div>
        <div className="divide-y divide-[#23274A]">
          {recent.map((user) => user && <div key={user.id} className="flex items-center gap-3 px-5 py-3.5"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#20243A] text-xs font-semibold text-indigo-200">{user.avatarInitials}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{user.name}</div><div className="truncate text-xs text-slate-500">{user.email}</div></div><span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-[10px] text-indigo-200">{user.role}</span><span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] text-emerald-300">OPERATIONAL</span></div>)}
        </div>
      </section>
      <div className="space-y-5">
        <section className="rounded-xl border border-[#23274A] bg-[#12152A] p-5"><div className="mb-4 text-xs font-semibold uppercase tracking-[.14em] text-slate-500">Content Queue</div><div className="flex items-center gap-3 rounded-lg bg-emerald-500/[.07] p-4"><span className="grid size-9 place-items-center rounded-full bg-emerald-500/15 text-emerald-300"><Check className="size-4" /></span><div><div className="text-sm font-medium">All knowledge nodes synchronized</div><div className="mt-1 text-xs text-slate-500">No pending content updates</div></div></div></section>
        <section className="rounded-xl border border-[#23274A] bg-[#12152A] p-5"><div className="mb-4 text-xs font-semibold uppercase tracking-[.14em] text-slate-500">Institutional Actions</div><div className="grid grid-cols-2 gap-3">{actions.map(({ title, icon: Icon, href }) => <Link key={title} href={href} className="flex min-h-24 flex-col justify-between rounded-lg border border-[#23274A] bg-[#171A30] p-4 hover:border-indigo-500/50"><Icon className="size-4 text-indigo-300" /><span className="text-sm">{title}</span></Link>)}</div></section>
      </div>
    </div>
    <section className="mt-72 grid gap-3 rounded-xl border border-[#23274A] bg-[#101222] p-5 sm:grid-cols-2"><div className="flex items-center justify-between text-xs text-slate-500"><span>System Sentinel · Database Node</span><span className="text-emerald-300">OPERATIONAL</span></div><div className="flex items-center justify-between text-xs text-slate-500"><span>API Interface</span><span className="text-emerald-300">OPERATIONAL</span></div></section>
  </div>;
}

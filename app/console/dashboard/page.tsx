'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, FileText, Lightbulb, MessageSquare, ShieldCheck, Users } from 'lucide-react';
import ConsoleDialog from '@/components/console/ConsoleDialog';
import { useConsoleToast } from '@/components/console/ConsoleToastProvider';
import { getConsoleMetrics } from '@/lib/mock/adminMetrics';
import { getDuplicateGroups, isPossibleDuplicate } from '@/lib/mock/users';
import type { AdminUser } from '@/lib/mock/users';
import { useAdminStore } from '@/lib/store/adminStore';
import { StudyLogger } from '@/lib/study/logger';

const recentIds = ['u3', 'u1', 'u2', 'u5', 'u6'];
const roleFilters = [['ALL', 'All'], ['ADMIN', 'Admins'], ['MENTOR', 'Mentors'], ['TRADER', 'Traders']] as const;
const quickActions = [
  { label: 'Manage Users', legacy: 'User Ops', icon: Users, href: '/console/users' },
  { label: 'Content Library', legacy: 'Library', icon: FileText, href: '/console/content' },
  { label: 'Moderation', legacy: 'Mod Desk', icon: MessageSquare, href: '/console/forum' },
  { label: 'Insights', legacy: 'Intelligence', icon: Lightbulb, href: '/console/analytics' },
];

export default function ConsoleOverviewPage() {
  const { state, updateUserRole } = useAdminStore();
  const { toast } = useConsoleToast();
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [auditUser, setAuditUser] = useState<AdminUser | null>(null);
  const [reviewGroup, setReviewGroup] = useState<AdminUser[] | null>(null);
  const metrics = getConsoleMetrics(state.users);
  const duplicates = useMemo(() => getDuplicateGroups(state.users), [state.users]);
  const recentUsers = recentIds.map((id) => state.users.find((user) => user.id === id)).filter((user): user is AdminUser => Boolean(user));
  const visibleUsers = recentUsers.filter((user) => {
    const roleMatches = roleFilter === 'ALL' || user.role === roleFilter;
    const searchMatches = `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase());
    return roleMatches && searchMatches;
  });

  const changeRole = (user: AdminUser, role: AdminUser['role']) => {
    if (user.id === 'u1' || user.role === role) return;
    updateUserRole(user.id, role);
    StudyLogger.log({ type: 'click', target: `Change role for ${user.name}`, route: '/console/dashboard' });
    toast(`${user.name}'s role changed to ${role}.`);
  };

  return <div className="space-y-6">
    <section className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[.16em] text-indigo-300">Overview</p><h2 className="font-display text-2xl font-bold sm:text-3xl">Platform at a glance</h2><p className="mt-2 text-sm text-slate-400">Key activity and recent account changes in one view.</p></div><Link href="/console/help" className="min-h-11 rounded-xl border border-[#303550] px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5">Legacy labels explained</Link></section>

    <section aria-label="Platform metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <Link key={metric.key} href={metric.href} title={metric.description} className="group min-h-[118px] rounded-2xl border border-[#23274A] bg-[#12152A] p-4 transition-colors hover:border-indigo-400/60 hover:bg-[#161A31]"><div className="flex items-start justify-between gap-3"><div className="text-sm font-medium text-slate-300">{metric.label}</div><span title={metric.description} aria-label={`${metric.label}: ${metric.description}`} className="grid size-6 place-items-center rounded-full border border-[#343958] text-xs text-slate-400">?</span></div>{metric.legacy && <div className="mt-1 text-xs text-slate-500">{metric.legacy}</div>}<div className="mt-3 font-display text-2xl font-bold">{metric.value}</div><div className="mt-1 flex items-center gap-1 text-xs text-indigo-300">Open details <ArrowUpRight className="size-3" aria-hidden="true"/></div></Link>)}</section>

    <div className="grid gap-5 2xl:grid-cols-[1.55fr_.95fr]">
      <section className="overflow-hidden rounded-2xl border border-[#23274A] bg-[#12152A]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#23274A] px-5 py-4"><div><h3 className="font-semibold">Recent onboarding</h3><p className="mt-1 text-xs text-slate-500">New accounts Â· latest five records</p></div><div className="flex flex-wrap items-center gap-1">{duplicates[0] && <button type="button" onClick={() => setReviewGroup(duplicates[0])} className="min-h-11 rounded-lg px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/10">Review duplicates ({duplicates.length})</button>}<Link href="/console/users" className="min-h-11 inline-flex items-center gap-1 rounded-lg px-3 text-xs font-semibold text-indigo-200 hover:bg-white/5">View all users <ArrowUpRight className="size-3.5"/></Link></div></div>
        <div className="flex flex-wrap items-center gap-2 border-b border-[#23274A] px-5 py-3"><div className="flex flex-wrap gap-1.5" aria-label="Filter onboarding by role">{roleFilters.map(([role, label]) => <button key={role} type="button" aria-pressed={roleFilter === role} onClick={() => setRoleFilter(role)} className={`min-h-11 rounded-lg px-3 text-xs ${roleFilter === role ? 'bg-indigo-500/20 font-semibold text-indigo-100' : 'text-slate-400 hover:bg-white/5'}`}>{label}</button>)}</div><label className="ml-auto flex min-h-11 min-w-[200px] flex-1 items-center rounded-xl border border-[#303550] bg-[#0F1223] px-3 sm:max-w-xs"><span className="sr-only">Search recent onboarding</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"/></label></div>
        <div className="divide-y divide-[#23274A]">{visibleUsers.map((user) => <div key={user.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5"><div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#20243A] text-xs font-semibold text-indigo-200">{user.avatarInitials}</div><div className="min-w-[150px] flex-1"><div className="flex flex-wrap items-center gap-2 text-sm font-medium">{user.name}{isPossibleDuplicate(user.id, duplicates) && <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-200">Possible duplicate</span>}</div><div className="mt-1 truncate text-xs text-slate-500">{user.email}</div></div><span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-100">{user.role}</span><span className={`rounded-full border px-2.5 py-1 text-xs ${user.status === 'LOCKED' ? 'border-rose-400/20 bg-rose-500/10 text-rose-200' : 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'}`}>{user.status === 'LOCKED' ? 'Locked' : 'Active'}</span><div className="flex flex-wrap items-center gap-2">
          <Link href={`/console/users?user=${encodeURIComponent(user.id)}`} className="inline-flex min-h-11 items-center rounded-lg border border-[#343958] px-3 text-xs text-slate-200 hover:bg-white/5">View profile</Link>
          <label className="sr-only" htmlFor={`role-${user.id}`}>Change role for {user.name}</label><select id={`role-${user.id}`} disabled={user.id === 'u1'} value={user.role} onChange={(event) => changeRole(user, event.target.value as AdminUser['role'])} className="min-h-11 max-w-[120px] rounded-lg border border-[#343958] bg-[#101326] px-2 text-xs text-slate-200 disabled:opacity-50"><option value="ADMIN">Admin</option><option value="MENTOR">Mentor</option><option value="TRADER">Trader</option></select>
          <button type="button" onClick={() => setAuditUser(user)} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs text-slate-200 hover:bg-white/5">Quick audit</button>
        </div></div>)}{visibleUsers.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate-500">No recent users match. Clear the search or choose another role.</p>}</div>
        <div aria-live="polite" className="border-t border-[#23274A] px-5 py-3 text-xs text-slate-500">Showing {visibleUsers.length} of {recentUsers.length} recent accounts</div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-1">
        <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="mb-4"><h3 className="font-semibold">Content queue</h3><p className="mt-1 text-xs text-slate-500">Review and publishing status</p></div><div className="flex items-center gap-3 rounded-xl border border-emerald-500/15 bg-emerald-500/[.06] p-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-300"><CheckCircle2 className="size-5"/></span><div><div className="text-sm font-medium">All content is up to date</div><div className="mt-1 text-xs text-slate-500">No pending content updates</div></div></div></section>
        <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="mb-4"><h3 className="font-semibold">Quick actions</h3><p className="mt-1 text-xs text-slate-500">Common administration tasks</p></div><div className="grid grid-cols-2 gap-3">{quickActions.map(({ label, legacy, icon: Icon, href }) => <Link key={label} href={href} className="flex min-h-[92px] flex-col justify-between rounded-xl border border-[#292D48] bg-[#161A30] p-3 hover:border-indigo-400/40"><Icon className="size-4 text-indigo-300"/><span><span className="block text-xs font-semibold">{label}</span><span className="mt-1 block text-xs text-slate-500">{legacy}</span></span></Link>)}</div></section>
        <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5 md:col-span-2 2xl:col-span-1"><div className="flex items-center justify-between"><div><h3 className="font-semibold">System status summary</h3><p className="mt-1 text-xs text-slate-500">Database and API health are also in the header.</p></div><ShieldCheck className="size-5 text-emerald-300"/></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="flex items-center justify-between rounded-xl bg-[#101326] px-3 py-2.5 text-xs"><span>Database node</span><span className="text-emerald-200">Healthy Â· 12 ms</span></div><div className="flex items-center justify-between rounded-xl bg-[#101326] px-3 py-2.5 text-xs"><span>API interface</span><span className="text-emerald-200">Healthy Â· 23 ms</span></div></div></section>
      </div>
    </div>
    <p className="text-center text-xs text-slate-600">Legacy metaphor labels appear secondarily to support transition. <Link href="/console/help" className="text-indigo-300 hover:underline">Open glossary</Link></p>

    {auditUser && <ConsoleDialog title={`Quick audit Â· ${auditUser.name}`} onClose={() => setAuditUser(null)}><div className="space-y-3 text-sm"><p className="text-slate-400">Account details and recorded admin changes.</p><div className="rounded-xl border border-[#292D48] p-4"><div>{auditUser.email}</div><div className="mt-2 text-xs text-slate-500">Role: {auditUser.role} Â· Status: {auditUser.status} Â· Joined: {auditUser.joined}</div></div><ul className="max-h-48 space-y-2 overflow-auto">{state.auditLog.filter((entry) => entry.userId === auditUser.id).slice(-8).reverse().map((entry) => <li key={entry.id} className="rounded-lg bg-[#101326] px-3 py-2"><span className="text-xs font-medium">{entry.action}</span><span className="ml-2 text-xs text-slate-500">{entry.detail}</span><time className="mt-1 block text-xs text-slate-600">{new Date(entry.at).toLocaleString()}</time></li>)}</ul>{state.auditLog.filter((entry) => entry.userId === auditUser.id).length === 0 && <p className="text-xs text-slate-500">No administrator changes have been recorded for this account.</p>}</div></ConsoleDialog>}
    {reviewGroup && <ConsoleDialog title="Review possible duplicates" onClose={() => setReviewGroup(null)} size="lg"><p className="mb-4 text-sm text-slate-400">Compare the matching accounts before deciding whether to keep both or review a deletion.</p><div className="grid gap-3 md:grid-cols-2">{reviewGroup.map((user) => <article key={user.id} className="rounded-xl border border-[#292D48] bg-[#101326] p-4"><div className="font-semibold">{user.name}</div><div className="mt-1 break-all text-xs text-slate-400">{user.email}</div><div className="mt-3 text-xs text-slate-500">{user.role} Â· {user.status} Â· {user.trades} trades</div><Link href={`/console/users?user=${encodeURIComponent(user.id)}`} onClick={() => setReviewGroup(null)} className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-[#343958] px-3 text-xs text-indigo-200">Compare in Users</Link></article>)}</div><div className="mt-5 flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setReviewGroup(null)} className="min-h-11 rounded-lg px-4 text-sm text-slate-300 hover:bg-white/5">Keep both accounts</button><Link href="/console/users?duplicates=true" onClick={() => setReviewGroup(null)} className="inline-flex min-h-11 items-center rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white">Review duplicates</Link></div></ConsoleDialog>}
    <div className="sr-only" aria-hidden="true">{duplicates.length} duplicate groups</div>
  </div>;
}

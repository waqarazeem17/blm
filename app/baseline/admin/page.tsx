'use client';

import { useMemo, useState } from 'react';
import { Eye, Pencil, LockKeyhole, Trash2 } from 'lucide-react';
import { useAdminStore, type AdminUser } from '@/lib/store/adminStore';
import { MOCK_TRADES } from '@/lib/mock/trades';

const formatMoney = (amount: number) => `${amount < 0 ? '-' : '+'}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BaselineAdminPage() {
  const { state, updateUserRole, updateUserStatus, deleteUser } = useAdminStore();
  const [search, setSearch] = useState('');
  const users = useMemo(() => state.users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())), [search, state.users]);
  const kpis = [['TOTAL FLEET', String(state.users.length)], ['NETWORK ACTIVITY', '81'], ['KNOWLEDGE NODES', '0'], ['SIGNAL PULSE', '0']];

  const editRole = (user: AdminUser) => {
    const choice = window.prompt(`Change role for ${user.name} (ADMIN, MENTOR, TRADER)`, user.role);
    if (choice && ['ADMIN', 'MENTOR', 'TRADER'].includes(choice.toUpperCase())) updateUserRole(user.id, choice.toUpperCase() as AdminUser['role']);
  };

  return <div className="space-y-6">
    <section className="flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">Fleet Command</div><h1 className="font-display text-3xl font-bold">Personnel Management</h1><p className="mt-2 text-sm text-slate-400">Manage user nodes, role clearances and network access.</p></div><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search to locate a node identity…" className="w-full max-w-sm rounded-lg border border-[#30334D] bg-[#12152A] px-4 py-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-400" /></section>
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(([label, value]) => <div key={label} className="rounded-xl border border-[#23274A] bg-[#12152A] p-4"><div className="text-[10px] font-semibold tracking-[.13em] text-slate-500">{label}</div><div className="mt-2 font-display text-2xl font-bold">{value}</div></div>)}</section>
    <div className="overflow-hidden rounded-xl border border-[#23274A] bg-[#12152A]"><div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-xs"><thead className="border-b border-[#23274A] bg-[#15182B] text-[10px] uppercase tracking-[.1em] text-slate-500"><tr>{['Personnel Identity', 'Role Clearance', 'Trades', 'Net P&L', 'Status', 'Onboarded', 'Security Action'].map((heading) => <th key={heading} className="px-4 py-4 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#23274A]">{users.map((user) => <tr key={user.id} data-study-user-id={user.id} className="hover:bg-white/[.02]"><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-[#20243A] text-[10px] font-semibold text-indigo-200">{user.avatarInitials}</span><span><span className="block text-xs font-medium text-slate-200">{user.name}</span><span className="mt-1 block text-[10px] text-slate-500">{user.email}</span></span></div></td><td className="px-4 py-3 text-slate-300">{user.role}</td><td className="px-4 py-3 font-mono text-slate-400">{user.trades}</td><td className={`px-4 py-3 font-mono ${user.netPnl < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{formatMoney(user.netPnl)}</td><td className="px-4 py-3"><span className={user.status === 'LOCKED' ? 'text-rose-300' : user.status === 'PENDING' ? 'text-amber-300' : 'text-emerald-300'}>{user.status}</span></td><td className="px-4 py-3 text-slate-500">{user.joined}</td><td className="px-4 py-3">{user.id === 'u1' ? <span className="text-[9px] tracking-wide text-indigo-300">SYSTEM PROTECTED</span> : <div className="flex items-center gap-0.5"><button onClick={() => window.alert(`${user.name} · ${user.email}`)} className="grid size-7 place-items-center text-slate-500 hover:text-white"><Eye className="size-3.5" /></button><button onClick={() => editRole(user)} className="grid size-7 place-items-center text-slate-500 hover:text-white"><Pencil className="size-3.5" /></button><button onClick={() => updateUserStatus(user.id, user.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED')} className="grid size-7 place-items-center text-slate-500 hover:text-amber-300"><LockKeyhole className="size-3.5" /></button><button onClick={() => deleteUser(user.id)} className="grid size-7 place-items-center text-slate-500 hover:text-rose-300"><Trash2 className="size-3.5" /></button></div>}</td></tr>)}</tbody></table></div><div className="border-t border-[#23274A] px-4 py-3 text-[10px] text-slate-500">Showing {users.length} of {state.users.length} personnel records · {MOCK_TRADES.length} platform trades</div></div>
  </div>;
}

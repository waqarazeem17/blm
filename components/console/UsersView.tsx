'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowDownUp, ArrowUp, ArrowDown, LockKeyhole, MoreHorizontal, ShieldCheck, Trash2, UsersRound, X } from 'lucide-react';
import ConsoleDialog from '@/components/console/ConsoleDialog';
import { useConsoleToast } from '@/components/console/ConsoleToastProvider';
import { getConsoleMetrics } from '@/lib/mock/adminMetrics';
import { getDuplicateGroups, isPossibleDuplicate, type AdminUser, type UserRole } from '@/lib/mock/users';
import { MOCK_TRADES } from '@/lib/mock/trades';
import { StudyLogger } from '@/lib/study/logger';
import { useAdminStore } from '@/lib/store/adminStore';

type SortKey = 'name' | 'role' | 'trades' | 'netPnl' | 'status' | 'joined';
type ConfirmAction = { kind: 'lock' | 'unlock' | 'delete'; user: AdminUser };

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: 'ADMIN', label: 'Admin' }, { value: 'MENTOR', label: 'Mentor' }, { value: 'TRADER', label: 'Trader' },
];
const money = (amount: number) => `${amount < 0 ? 'Ã¢Ë†â€™' : '+'}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Highlight({ value, query }: { value: string; query: string }) {
  if (!query.trim()) return <>{value}</>;
  const index = value.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return <>{value}</>;
  return <>{value.slice(0, index)}<mark className="rounded bg-amber-300/20 text-amber-100">{value.slice(index, index + query.length)}</mark>{value.slice(index + query.length)}</>;
}

export default function UsersView() {
  const { state, updateUserRole, updateUserStatus, deleteUser, restoreUser } = useAdminStore();
  const { toast } = useConsoleToast();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [moreUserId, setMoreUserId] = useState<string | null>(null);
  const [roleDialogUser, setRoleDialogUser] = useState<AdminUser | null>(null);
  const [roleChoice, setRoleChoice] = useState<UserRole>('TRADER');
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [typedEmail, setTypedEmail] = useState('');
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [bulkLockOpen, setBulkLockOpen] = useState(false);
  const [bulkRole, setBulkRole] = useState<UserRole>('MENTOR');
  const queryHandled = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (queryHandled.current) return;
    const frame = requestAnimationFrame(() => {
      if (queryHandled.current) return;
      queryHandled.current = true;
      const params = new URLSearchParams(window.location.search);
      const userId = params.get('user');
      if (userId) setSelectedUserId(userId);
      if (params.get('duplicates') === 'true') setDuplicateDialogOpen(true);
      if (params.get('status')) setStatusFilter(params.get('status') ?? 'ALL');
      const action = params.get('action');
      const user = state.users.find((candidate) => candidate.id === userId);
      if (user && action === 'role') { setRoleDialogUser(user); setRoleChoice(user.role); }
      if (user && action === 'status') { setConfirmAction({ kind: user.status === 'LOCKED' ? 'unlock' : 'lock', user }); StudyLogger.log({ type: 'confirm_dialog_shown', target: `${user.status === 'LOCKED' ? 'Unlock' : 'Lock'} ${user.name}`, route: '/console/users' }); }
      if (user && action === 'delete') { setConfirmAction({ kind: 'delete', user }); StudyLogger.log({ type: 'confirm_dialog_shown', target: `Delete ${user.name}`, route: '/console/users' }); }
    });
    return () => cancelAnimationFrame(frame);
  }, [state.users]);

  const duplicateGroups = useMemo(() => getDuplicateGroups(state.users), [state.users]);
  const filteredUsers = useMemo(() => {
    const normalized = debouncedQuery.toLowerCase();
    const values = state.users.filter((user) => {
      const matchesQuery = !normalized || `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(normalized);
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || user.status === statusFilter;
      const matchesDuplicate = !duplicatesOnly || isPossibleDuplicate(user.id, duplicateGroups);
      return matchesQuery && matchesRole && matchesStatus && matchesDuplicate;
    });
    const direction = sortDirection === 'asc' ? 1 : -1;
    values.sort((a, b) => {
      const left = a[sortKey]; const right = b[sortKey];
      if (typeof left === 'number' && typeof right === 'number') return (left - right) * direction;
      return String(left).localeCompare(String(right)) * direction;
    });
    return values;
  }, [debouncedQuery, duplicateGroups, duplicatesOnly, roleFilter, sortDirection, sortKey, state.users, statusFilter]);

  const selectedUser = state.users.find((user) => user.id === selectedUserId) ?? null;
  const selectableUsers = filteredUsers.filter((user) => user.id !== 'u1');
  const selectedAllFiltered = selectableUsers.length > 0 && selectableUsers.every((user) => selectedIds.includes(user.id));
  const metrics = getConsoleMetrics(state.users);

  const logClick = (target: string, detail?: string) => StudyLogger.log({ type: 'click', target, detail, route: '/console/users' });
  const openConfirm = (action: ConfirmAction) => {
    if (action.user.id === 'u1') return;
    setConfirmAction(action);
    setTypedEmail('');
    logClick(`${action.kind} action menu`, action.user.email);
    StudyLogger.log({ type: 'confirm_dialog_shown', target: `${action.kind} ${action.user.name}`, route: '/console/users' });
  };

  const performConfirmation = () => {
    if (!confirmAction) return;
    const { user, kind } = confirmAction;
    if (kind === 'delete') {
      if (typedEmail.trim().toLowerCase() !== user.email.toLowerCase()) return;
      deleteUser(user.id);
      setSelectedUserId(null);
      toast(`${user.name} was deleted.`, { actionLabel: 'Undo', duration: 10_000, onAction: () => { restoreUser(user.id); StudyLogger.log({ type: 'undo_used', target: `Restore ${user.name}`, route: '/console/users' }); } });
    } else {
      const previous = user.status;
      const next = kind === 'lock' ? 'LOCKED' : 'ACTIVE';
      updateUserStatus(user.id, next);
      toast(`${user.name}'s account is ${next === 'LOCKED' ? 'locked' : 'unlocked'}.`, { actionLabel: 'Undo', duration: 10_000, onAction: () => { updateUserStatus(user.id, previous); StudyLogger.log({ type: 'undo_used', target: `Restore status for ${user.name}`, route: '/console/users' }); } });
    }
    setConfirmAction(null);
    setMoreUserId(null);
  };

  const commitRole = (user: AdminUser, role: UserRole) => {
    if (user.id === 'u1' || user.role === role) { setRoleDialogUser(null); return; }
    updateUserRole(user.id, role);
    logClick(`Change role for ${user.name}`, role);
    toast(`${user.name}'s role changed to ${roleOptions.find((option) => option.value === role)?.label}.`);
    setRoleDialogUser(null);
  };

  const toggleSelected = (userId: string) => setSelectedIds((current) => current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]);
  const selectAllFiltered = () => setSelectedIds((current) => selectedAllFiltered ? current.filter((id) => !filteredUsers.some((user) => user.id === id)) : [...new Set([...current, ...filteredUsers.filter((user) => user.id !== 'u1').map((user) => user.id)])]);

  const applyBulkRole = () => {
    selectedIds.filter((id) => id !== 'u1').forEach((id) => updateUserRole(id, bulkRole));
    toast(`Role updated for ${selectedIds.filter((id) => id !== 'u1').length} selected accounts.`);
    setSelectedIds([]);
  };

  const lockSelected = () => {
    const targets = state.users.filter((user) => selectedIds.includes(user.id) && user.id !== 'u1' && user.status !== 'LOCKED');
    const prior = targets.map((user) => ({ id: user.id, status: user.status }));
    targets.forEach((user) => updateUserStatus(user.id, 'LOCKED'));
    toast(`Locked ${targets.length} selected accounts.`, { actionLabel: 'Undo', duration: 10_000, onAction: () => { prior.forEach((item) => updateUserStatus(item.id, item.status)); StudyLogger.log({ type: 'undo_used', target: 'Undo bulk lock', route: '/console/users' }); } });
    setBulkLockOpen(false);
    setSelectedIds([]);
  };

  const sortBy = (key: SortKey) => {
    if (sortKey === key) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDirection('asc'); }
  };
  const sortIndicator = (key: SortKey) => sortKey !== key ? <ArrowDownUp className="ml-1 inline size-3 opacity-50" aria-hidden="true"/> : sortDirection === 'asc' ? <ArrowUp className="ml-1 inline size-3" aria-hidden="true"/> : <ArrowDown className="ml-1 inline size-3" aria-hidden="true"/>;
  const rowKeys = (event: KeyboardEvent<HTMLTableRowElement>, userId: string) => { if (event.currentTarget !== event.target) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedUserId(userId); } };

  return <div className="space-y-5 pb-24">
    <section><p className="mb-1 text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Account administration</p><h2 className="font-display text-2xl font-bold">Users</h2><p className="mt-1 text-xs text-slate-400">Find accounts, review duplicates, and manage access.</p></section>
    <section aria-label="Platform metrics" className="grid grid-cols-2 gap-2 xl:grid-cols-4">{metrics.map((metric) => <Link key={metric.key} href={metric.href} title={metric.description} className="rounded-xl border border-[#23274A] bg-[#12152A] px-4 py-3 hover:border-indigo-400/40"><div className="text-xs text-slate-400">{metric.label}</div><div className="mt-1 font-display text-xl font-semibold">{metric.value}</div></Link>)}</section>
    <section className="rounded-2xl border border-[#23274A] bg-[#12152A]">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#23274A] p-4"><label className="min-w-[220px] flex-1"><span className="sr-only">Search users</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, or role" className="min-h-11 w-full rounded-xl border border-[#303550] bg-[#0F1223] px-3 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-400"/></label><div className="flex flex-wrap gap-1.5" aria-label="Filter by role">{[['ALL','All'],['ADMIN','Admins'],['MENTOR','Mentors'],['TRADER','Traders']].map(([value,label]) => <button key={value} type="button" aria-pressed={roleFilter === value} onClick={() => setRoleFilter(value)} className={`min-h-11 rounded-lg px-3 text-xs ${roleFilter === value ? 'bg-indigo-500/20 font-semibold text-indigo-100' : 'text-slate-400 hover:bg-white/5'}`}>{label}</button>)}</div><label className="flex items-center gap-2 text-xs text-slate-400"><span className="sr-only">Filter by account status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-11 rounded-lg border border-[#303550] bg-[#0F1223] px-3 text-xs"><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="LOCKED">Locked</option><option value="PENDING">Pending review</option></select></label><label className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-xs text-slate-400"><input type="checkbox" checked={duplicatesOnly} onChange={(event) => setDuplicatesOnly(event.target.checked)} className="size-4 accent-indigo-400"/>Show duplicates only</label><button type="button" onClick={() => setDuplicateDialogOpen(true)} className="min-h-11 rounded-lg border border-amber-400/20 px-3 text-xs text-amber-200 hover:bg-amber-500/10">Review duplicates ({duplicateGroups.length})</button></div>
      <div className="max-h-[calc(100vh-340px)] min-h-[280px] overflow-auto"><table className="w-full min-w-[1060px] border-separate border-spacing-0 text-left text-sm"><thead className="sticky top-0 z-10 bg-[#171A30] text-xs text-slate-400"><tr><th className="w-12 px-4 py-3"><label className="grid size-11 place-items-center"><span className="sr-only">Select all filtered accounts</span><input type="checkbox" aria-label="Select all filtered accounts" checked={selectedAllFiltered} onChange={selectAllFiltered} className="size-4 accent-indigo-400"/></label></th>{([['name','User'],['role','Role'],['trades','Trades'],['netPnl','Net P&L'],['status','Status'],['joined','Joined']] as Array<[SortKey,string]>).map(([key,label]) => <th key={key} scope="col" aria-sort={sortKey === key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-3 py-3 font-medium"><button type="button" onClick={() => sortBy(key)} className="min-h-11 rounded-md px-1 text-left hover:text-white">{label}{sortIndicator(key)}</button></th>)}<th scope="col" className="px-4 py-3 text-right font-medium">Actions</th></tr></thead><tbody className="divide-y divide-[#23274A]">
        {filteredUsers.map((user) => { const duplicate = isPossibleDuplicate(user.id, duplicateGroups); const locked = user.status === 'LOCKED'; return <tr key={user.id} data-study-user-id={user.id} tabIndex={0} aria-label={`${user.name}, ${user.role}, ${user.status}`} onClick={(event) => { const target = event.target as HTMLElement; if (!target.closest('button, input, select, a, label')) setSelectedUserId(user.id); }} onKeyDown={(event) => rowKeys(event, user.id)} className="border-b border-[#23274A] outline-none hover:bg-white/[.025] focus-visible:bg-indigo-500/[.08]">
          <td className="px-4 py-3"><label className="grid size-11 place-items-center"><span className="sr-only">Select {user.name}</span><input type="checkbox" aria-label={`Select ${user.name}`} checked={selectedIds.includes(user.id)} disabled={user.id === 'u1'} onChange={() => toggleSelected(user.id)} className="size-4 accent-indigo-400 disabled:opacity-40"/></label></td>
          <td className="px-3 py-3"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#20243A] text-xs font-semibold text-indigo-200">{user.avatarInitials}</span><span className="min-w-0"><button type="button" onClick={() => setSelectedUserId(user.id)} className="block truncate text-left text-sm font-medium text-slate-100 hover:text-indigo-200"><Highlight value={user.name} query={debouncedQuery}/></button><span className="mt-1 block truncate text-xs text-slate-400"><Highlight value={user.email} query={debouncedQuery}/></span>{duplicate && <span className="mt-1 inline-flex rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-200">Possible duplicate</span>}</span></div></td>
          <td className="px-3 py-3"><span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-100">{user.role}</span></td><td className="px-3 py-3 font-mono text-xs">{user.trades}</td><td className={`px-3 py-3 font-mono text-xs ${user.netPnl < 0 ? 'text-rose-300' : 'text-emerald-200'}`}>{money(user.netPnl)}</td><td className="px-3 py-3"><span className={`inline-flex items-center gap-1.5 text-xs ${locked ? 'text-rose-200' : user.status === 'PENDING' ? 'text-amber-200' : 'text-emerald-200'}`}>{locked && <LockKeyhole className="size-3.5" aria-hidden="true"/>}{locked ? 'Locked' : user.status === 'PENDING' ? 'Pending review' : 'Active'}</span></td><td className="px-3 py-3 text-xs text-slate-400">{user.joined}</td>
          <td className="px-4 py-3"><div className="flex items-center justify-end gap-2">{user.id === 'u1' ? <span title="This is the active administrator account. It cannot be demoted, locked or deleted." className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-indigo-400/20 px-3 text-xs text-indigo-200"><ShieldCheck className="size-4" aria-hidden="true"/>System protected</span> : <><button type="button" onClick={() => setSelectedUserId(user.id)} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs text-slate-200 hover:bg-white/5">View</button><button type="button" onClick={() => { setRoleChoice(user.role); setRoleDialogUser(user); }} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs text-slate-200 hover:bg-white/5">Change role</button><div className="relative"><button type="button" aria-label={`More actions for ${user.name}`} aria-expanded={moreUserId === user.id} onClick={() => setMoreUserId((id) => id === user.id ? null : user.id)} className="grid size-11 place-items-center rounded-lg border border-[#343958] text-slate-300 hover:bg-white/5"><MoreHorizontal className="size-5" aria-hidden="true"/></button>{moreUserId === user.id && <div className="absolute right-0 top-12 z-30 w-48 rounded-xl border border-[#343958] bg-[#171A2E] p-1.5 shadow-xl"><button type="button" onClick={() => openConfirm({ kind: locked ? 'unlock' : 'lock', user })} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-xs text-slate-200 hover:bg-white/5"><LockKeyhole className="size-4"/>{locked ? 'Unlock account' : 'Lock account'}</button><div className="my-1 border-t border-[#343958]"/><button type="button" onClick={() => openConfirm({ kind: 'delete', user })} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-xs text-rose-200 hover:bg-rose-500/10"><Trash2 className="size-4"/>Delete account</button></div>}</div></>}</div></td>
        </tr>; })}
        {filteredUsers.length === 0 && <tr><td colSpan={8} className="px-6 py-12 text-center"><UsersRound className="mx-auto size-7 text-slate-400"/><p className="mt-3 text-sm font-medium">No accounts found</p><p className="mt-1 text-xs text-slate-400">Clear your search or filters to see more users.</p><button type="button" onClick={() => { setQuery(''); setRoleFilter('ALL'); setStatusFilter('ALL'); setDuplicatesOnly(false); }} className="mt-4 min-h-11 rounded-lg border border-[#343958] px-4 text-xs text-slate-200">Clear filters</button></td></tr>}
      </tbody></table></div>
      <div aria-live="polite" className="flex items-center justify-between border-t border-[#23274A] px-4 py-3 text-xs text-slate-400"><span>{filteredUsers.length} accounts</span><span>{state.users.length} total</span></div>
    </section>

    {selectedIds.length > 0 && <div className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-4xl flex-wrap items-center gap-3 rounded-2xl border border-[#41486B] bg-[#171A2E] p-3 shadow-2xl"><span className="px-2 text-xs font-semibold">{selectedIds.length} selected</span><label className="sr-only" htmlFor="bulk-role">Set selected users&apos; role</label><select id="bulk-role" value={bulkRole} onChange={(event) => setBulkRole(event.target.value as UserRole)} className="min-h-11 rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-xs"><option value="ADMIN">Admin</option><option value="MENTOR">Mentor</option><option value="TRADER">Trader</option></select><button type="button" onClick={applyBulkRole} className="min-h-11 rounded-lg bg-indigo-500 px-3 text-xs font-semibold text-white">Change role</button><button type="button" onClick={() => setBulkLockOpen(true)} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs text-slate-200">Lock selected</button><button type="button" onClick={() => setSelectedIds([])} className="ml-auto grid size-11 place-items-center rounded-lg text-slate-400 hover:bg-white/5" aria-label="Clear selection"><X className="size-4"/></button></div>}

    {roleDialogUser && <ConsoleDialog title={`Change role Ã‚Â· ${roleDialogUser.name}`} onClose={() => setRoleDialogUser(null)}><p className="mb-4 text-sm text-slate-400">Choose the account&apos;s new role. This change is recorded in its audit history.</p><label htmlFor="role-choice" className="mb-2 block text-xs text-slate-300">Role</label><select id="role-choice" value={roleChoice} onChange={(event) => setRoleChoice(event.target.value as UserRole)} className="min-h-11 w-full rounded-xl border border-[#343958] bg-[#101326] px-3 text-sm"><option value="ADMIN">Admin</option><option value="MENTOR">Mentor</option><option value="TRADER">Trader</option></select><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setRoleDialogUser(null)} className="min-h-11 rounded-lg px-4 text-sm text-slate-300 hover:bg-white/5">Cancel</button><button type="button" onClick={() => commitRole(roleDialogUser, roleChoice)} className="min-h-11 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white">Save role</button></div></ConsoleDialog>}

    {confirmAction && <ConsoleDialog title={confirmAction.kind === 'delete' ? 'Delete account?' : `${confirmAction.kind === 'lock' ? 'Lock' : 'Unlock'} account?`} onClose={() => setConfirmAction(null)}><div className="space-y-4 text-sm"><p className="text-slate-300"><strong>{confirmAction.user.name}</strong> Ã‚Â· {confirmAction.user.email}</p>{confirmAction.kind === 'delete' ? <><p className="text-slate-400">This permanently removes this demo account and its profile from the shared prototype data. Enter the account email to confirm.</p><label htmlFor="delete-email" className="block text-xs text-slate-300">Type {confirmAction.user.email}</label><input id="delete-email" autoComplete="off" value={typedEmail} onChange={(event) => setTypedEmail(event.target.value)} className="min-h-11 w-full rounded-xl border border-[#343958] bg-[#101326] px-3 text-sm outline-none focus:border-rose-400"/></> : <p className="text-slate-400">{confirmAction.kind === 'lock' ? 'This account will lose access until an administrator unlocks it.' : 'This account will regain access to the prototype.'} You can undo this change for 10 seconds.</p>}<div className="flex justify-end gap-2"><button type="button" onClick={() => setConfirmAction(null)} className="min-h-11 rounded-lg px-4 text-sm text-slate-300 hover:bg-white/5">Cancel</button><button type="button" disabled={confirmAction.kind === 'delete' && typedEmail.trim().toLowerCase() !== confirmAction.user.email.toLowerCase()} onClick={performConfirmation} className={`min-h-11 rounded-lg px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 ${confirmAction.kind === 'delete' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-500 hover:bg-indigo-400'}`}>{confirmAction.kind === 'delete' ? 'Delete account' : confirmAction.kind === 'lock' ? 'Lock account' : 'Unlock account'}</button></div></div></ConsoleDialog>}

    {bulkLockOpen && <ConsoleDialog title="Lock selected accounts?" onClose={() => setBulkLockOpen(false)}><p className="text-sm text-slate-400">{selectedIds.length} selected accounts will lose access. This action can be undone for 10 seconds.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setBulkLockOpen(false)} className="min-h-11 rounded-lg px-4 text-sm text-slate-300">Cancel</button><button type="button" onClick={lockSelected} className="min-h-11 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white">Lock selected</button></div></ConsoleDialog>}

    {duplicateDialogOpen && <ConsoleDialog title="Compare possible duplicates" size="lg" onClose={() => setDuplicateDialogOpen(false)}><p className="mb-4 text-sm text-slate-400">Compare matching names or emails, then decide whether to keep both accounts or remove one.</p><div className="max-h-[55vh] space-y-4 overflow-auto">{duplicateGroups.map((group) => <section key={group.map((user) => user.id).join(':')} className="rounded-xl border border-[#343958] p-4"><h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-200">Matching account details</h3><div className="grid gap-3 md:grid-cols-2">{group.map((user) => <article key={user.id} className="rounded-xl bg-[#101326] p-3"><div className="font-medium">{user.name}</div><div className="mt-1 break-all text-xs text-slate-400">{user.email}</div><div className="mt-2 text-xs text-slate-400">{user.role} Ã‚Â· {user.status} Ã‚Â· {user.trades} trades Ã‚Â· {money(user.netPnl)}</div><button type="button" disabled={user.id === 'u1'} onClick={() => { setDuplicateDialogOpen(false); openConfirm({ kind: 'delete', user }); }} className="mt-3 min-h-11 rounded-lg border border-rose-400/20 px-3 text-xs text-rose-200 disabled:opacity-40">Remove this accountÃ¢â‚¬Â¦</button></article>)}</div></section>)}{duplicateGroups.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No duplicate names or email addresses are present in the current data.</p>}</div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDuplicateDialogOpen(false)} className="min-h-11 rounded-lg px-4 text-sm text-slate-300">Keep accounts separate</button><button type="button" onClick={() => { setDuplicatesOnly(true); setDuplicateDialogOpen(false); }} className="min-h-11 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white">Show duplicates only</button></div></ConsoleDialog>}

    {selectedUser && <aside aria-label={`User details for ${selectedUser.name}`} className="fixed inset-y-0 right-0 z-[70] flex w-[min(520px,100vw)] flex-col border-l border-[#343958] bg-[#111426] shadow-2xl shadow-black/60"><header className="flex items-center justify-between border-b border-[#292D48] p-5"><div><p className="text-xs text-slate-400">User detail</p><h2 className="mt-1 text-lg font-semibold">{selectedUser.name}</h2></div><button type="button" onClick={() => setSelectedUserId(null)} aria-label="Close user details" className="grid size-11 place-items-center rounded-xl text-slate-400 hover:bg-white/5"><X className="size-4"/></button></header><div className="flex-1 space-y-5 overflow-auto p-5"><div className="rounded-xl border border-[#292D48] bg-[#15182B] p-4"><p className="break-all text-sm">{selectedUser.email}</p><p className="mt-2 text-xs text-slate-400">{selectedUser.role} Ã‚Â· {selectedUser.status} Ã‚Â· Joined {selectedUser.joined}</p><p className="mt-3 text-xs text-slate-400">{selectedUser.trades} trades Ã‚Â· {money(selectedUser.netPnl)}</p></div><section><h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Role and account history</h3><div className="space-y-2">{state.auditLog.filter((entry) => entry.userId === selectedUser.id).slice(-10).reverse().map((entry) => <div key={entry.id} className="rounded-lg bg-[#15182B] px-3 py-2"><div className="text-xs font-medium">{entry.action}</div><div className="mt-1 text-xs text-slate-400">{entry.detail}</div><time className="mt-1 block text-xs text-slate-400">{new Date(entry.at).toLocaleString()}</time></div>)}{state.auditLog.filter((entry) => entry.userId === selectedUser.id).length === 0 && <p className="rounded-lg bg-[#15182B] p-3 text-xs text-slate-400">No recorded account changes.</p>}</div></section><section><h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Recent trades</h3><div className="space-y-2">{MOCK_TRADES.filter((trade) => trade.userId === selectedUser.id).slice(-5).reverse().map((trade) => <div key={trade.id} className="flex justify-between rounded-lg bg-[#15182B] px-3 py-2 text-xs"><span>{trade.symbol} Ã‚Â· {trade.result}</span><span className={trade.netPnl < 0 ? 'text-rose-300' : 'text-emerald-200'}>{money(trade.netPnl)}</span></div>)}{!MOCK_TRADES.some((trade) => trade.userId === selectedUser.id) && <p className="rounded-lg bg-[#15182B] p-3 text-xs text-slate-400">No trade records are associated with this account.</p>}</div></section></div></aside>}
  </div>;
}

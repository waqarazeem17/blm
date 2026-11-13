'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, UserRound } from 'lucide-react';
import { useAdminStore } from '@/lib/store/adminStore';
import { StudyLogger } from '@/lib/study/logger';

type PaletteItem = { label: string; detail: string; href: string; kind: 'page' | 'user' | 'action' };

const pages: PaletteItem[] = [
  { label: 'Overview', detail: 'Console dashboard', href: '/console/dashboard', kind: 'page' },
  { label: 'Users', detail: 'Search and manage accounts', href: '/console/users', kind: 'page' },
  { label: 'Analytics', detail: 'Platform performance', href: '/console/analytics', kind: 'page' },
  { label: 'Content', detail: 'Content library', href: '/console/content', kind: 'page' },
  { label: 'Forum', detail: 'Forum moderation', href: '/console/forum', kind: 'page' },
  { label: 'Help', detail: 'Legacy term glossary', href: '/console/help', kind: 'page' },
];

function score(item: PaletteItem, query: string) {
  if (!query.trim()) return item.kind === 'page' ? 1 : 0;
  const words = query.toLowerCase().trim().split(/\s+/);
  const text = `${item.label} ${item.detail}`.toLowerCase();
  return words.every((word) => text.includes(word)) ? words.length + (item.label.toLowerCase().startsWith(words[0]) ? 2 : 0) : 0;
}

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { state } = useAdminStore();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      previousFocus.current?.focus();
      setQuery('');
      setActiveIndex(0);
    };
  }, [open]);

  const items = useMemo(() => {
    const userItems = state.users.flatMap((user): PaletteItem[] => [
      { label: user.name, detail: `${user.email} Ã‚Â· ${user.role}`, href: `/console/users?user=${encodeURIComponent(user.id)}`, kind: 'user' },
      { label: `Change role of ${user.name}`, detail: `${user.email} Ã‚Â· Change role`, href: `/console/users?user=${encodeURIComponent(user.id)}&action=role`, kind: 'action' },
      { label: `${user.status === 'LOCKED' ? 'Unlock' : 'Lock'} account: ${user.name}`, detail: `${user.email} Ã‚Â· ${user.status}`, href: `/console/users?user=${encodeURIComponent(user.id)}&action=status`, kind: 'action' },
    ]);
    return [...pages, ...userItems]
      .map((item) => ({ item, score: score(item, query) }))
      .filter(({ score: itemScore }) => itemScore > 0)
      .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
      .slice(0, 12)
      .map(({ item }) => item);
  }, [query, state.users]);

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

  if (!open) return null;

  const select = (item: PaletteItem) => {
    const searches = [item.label, ...recent.filter((entry) => entry !== item.label)].slice(0, 5);
    setRecent(searches);
    localStorage.setItem('blm_palette_recent', JSON.stringify(searches));
    StudyLogger.log({ type: query ? 'search_used' : 'palette_used', target: item.label, route: item.href });
    onClose();
    router.push(item.href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); setActiveIndex((index) => (index + 1) % Math.max(items.length, 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActiveIndex((index) => (index - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1)); }
    else if (event.key === 'Enter' && items[safeIndex]) { event.preventDefault(); select(items[safeIndex]); }
    else if (event.key === 'Tab') {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('input, button:not([disabled]), a[href]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  };

  return <div className="fixed inset-0 z-[90] flex items-start justify-center bg-black/65 px-4 pt-[12vh]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="command-title" onKeyDown={onKeyDown} className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#343958] bg-[#14172A] shadow-2xl shadow-black/60">
      <h2 id="command-title" className="sr-only">Global search and command palette</h2>
      <div className="flex items-center gap-3 border-b border-[#292D48] px-5"><Search className="size-5 text-indigo-300" aria-hidden="true"/><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users, pages, and actionsÃ¢â‚¬Â¦" aria-label="Search users, pages, and actions" className="h-16 min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-slate-400"/><kbd className="rounded border border-[#343958] px-2 py-1 text-xs text-slate-400">Esc</kbd></div>
      <div className="max-h-[55vh] overflow-y-auto p-2" role="listbox" aria-label="Search results">
        {items.length ? items.map((item, index) => <button key={`${item.kind}:${item.label}`} role="option" aria-selected={safeIndex === index} onMouseEnter={() => setActiveIndex(index)} onClick={() => select(item)} className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 text-left ${safeIndex === index ? 'bg-indigo-500/15 text-white' : 'text-slate-300 hover:bg-white/5'}`}><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#20243A] text-indigo-200">{item.kind === 'user' ? <UserRound className="size-4" aria-hidden="true"/> : <ArrowRight className="size-4" aria-hidden="true"/>}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{item.label}</span><span className="block truncate text-xs text-slate-400">{item.detail}</span></span><span className="text-xs uppercase tracking-widest text-slate-400">{item.kind}</span></button>) : <p className="px-4 py-8 text-center text-sm text-slate-400">No matching users, pages, or actions.</p>}
      </div>
      {!query && recent.length > 0 && <div className="border-t border-[#292D48] px-5 py-3 text-xs text-slate-400">Recent: {recent.slice(0, 3).join(' Ã‚Â· ')}</div>}
      <div className="flex items-center justify-between border-t border-[#292D48] px-5 py-3 text-xs text-slate-400"><span>Ã¢â€ â€˜Ã¢â€ â€œ to navigate Ã‚Â· Enter to open</span><span>Search covers users, pages and actions</span></div>
    </div>
  </div>;
}

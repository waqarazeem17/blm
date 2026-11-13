'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Activity, Bell, BookOpen, ChevronLeft, ChevronRight, Command, FileChartColumn, LayoutDashboard, LifeBuoy, LogOut, MessageSquare, Search, Users } from 'lucide-react';
import CommandPalette from '@/components/console/CommandPalette';
import SystemHealth from '@/components/console/SystemHealth';
import { ConsoleToastProvider } from '@/components/console/ConsoleToastProvider';
import { useAdminStore } from '@/lib/store/adminStore';

const items = [
  { href: '/console/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/console/users', label: 'Users', icon: Users },
  { href: '/console/analytics', label: 'Analytics', icon: FileChartColumn },
  { href: '/console/content', label: 'Content', icon: BookOpen },
  { href: '/console/forum', label: 'Forum', icon: MessageSquare },
  { href: '/console/help', label: 'Help', icon: LifeBuoy },
];
const titleMap = Object.fromEntries(items.map(({ href, label }) => [href, label]));

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, dispatch } = useAdminStore();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const collapsed = state.sidebarCollapsed;
  const pageTitle = useMemo(() => titleMap[pathname] ?? 'Overview', [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return <div className="min-h-screen bg-[#0B0D17] text-[#E6E8F5]">
    <a href="#console-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-black">Skip to main content</a>
    <aside className={`fixed inset-y-0 left-0 z-30 hidden border-r border-[#23274A] bg-[#101326] transition-[width] duration-150 lg:flex lg:flex-col ${collapsed ? 'w-[76px]' : 'w-[248px]'}`}>
      <div className={`flex h-[76px] items-center border-b border-[#23274A] ${collapsed ? 'justify-center px-2' : 'gap-3 px-5'}`}><Link href="/console/dashboard" aria-label="BlackLine Matrix overview" className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-500/20 font-display font-bold text-indigo-200">BL</Link>{!collapsed && <span className="text-sm font-semibold tracking-wide">BlackLine Matrix</span>}</div>
      {!collapsed && <div className="mx-4 my-5 rounded-xl border border-[#23274A] bg-[#15182B] p-3"><div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-200">MS</div><div><div className="text-xs font-semibold">Muhammad Sami ullah</div><div className="mt-1 text-[10px] tracking-[.14em] text-indigo-300">ADMIN</div></div></div></div>}
      <nav aria-label="Primary" className="space-y-1 px-3">
        {!collapsed && <div className="mb-2 px-3 pt-2 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-500">Workspace</div>}
        {items.map(({ href, label, icon: Icon }) => { const active = pathname === href || (href !== '/console/dashboard' && pathname.startsWith(`${href}/`)); return <Link key={href} href={href} aria-current={active ? 'page' : undefined} title={collapsed ? label : undefined} className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors ${active ? 'bg-indigo-500/15 font-semibold text-indigo-100' : 'text-slate-400 hover:bg-white/5 hover:text-white'} ${collapsed ? 'justify-center' : ''}`}>{active && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-indigo-300" aria-hidden="true"/>}<Icon className="size-4 shrink-0" aria-hidden="true"/>{!collapsed && label}</Link>; })}
      </nav>
      <div className="mt-auto space-y-1 border-t border-[#23274A] p-3"><button type="button" onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl px-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white">{collapsed ? <ChevronRight className="size-4"/> : <><ChevronLeft className="size-4"/>Collapse sidebar</>}</button><Link href="/baseline/dashboard" className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs text-slate-500 hover:bg-white/5 hover:text-slate-200 ${collapsed ? 'justify-center' : ''}`} title={collapsed ? 'Switch to Legacy view' : undefined}><Activity className="size-4"/>{!collapsed && 'Switch to Legacy view'}</Link><Link href="/" className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs text-slate-500 hover:bg-white/5 hover:text-slate-200 ${collapsed ? 'justify-center' : ''}`} title={collapsed ? 'Home' : undefined}><LogOut className="size-4"/>{!collapsed && 'Return to website'}</Link></div>
    </aside>
    <div className={`min-h-screen transition-[padding] duration-150 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'}`}>
      <header className="sticky top-0 z-20 flex min-h-[76px] items-center gap-3 border-b border-[#23274A] bg-[#0B0D17]/95 px-4 backdrop-blur sm:px-6">
        <div className="min-w-0"><h1 className="truncate font-display text-lg font-semibold">{pageTitle}</h1><p className="text-[11px] text-slate-500">BlackLine Matrix · Admin console</p></div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3"><button type="button" onClick={() => setPaletteOpen(true)} className="flex min-h-11 items-center gap-2 rounded-xl border border-[#303550] bg-[#12152A] px-3 text-xs text-slate-400 hover:border-indigo-400/60 hover:text-white"><Search className="size-4" aria-hidden="true"/><span className="hidden sm:inline">Search</span><kbd className="hidden rounded border border-[#343958] px-1.5 py-0.5 font-mono text-[10px] sm:inline">Ctrl K</kbd><span className="sr-only">Open command palette</span></button><SystemHealth/><button type="button" aria-label="Notifications (placeholder)" className="grid size-11 place-items-center rounded-xl border border-[#303550] text-slate-400 hover:bg-white/5"><Bell className="size-4" aria-hidden="true"/></button><button type="button" aria-label="Profile menu (placeholder)" className="grid size-10 place-items-center rounded-full bg-[#232743] text-xs font-semibold text-indigo-100">MS</button><button type="button" onClick={() => setMobileNavOpen((value) => !value)} aria-expanded={mobileNavOpen} aria-label="Toggle navigation" className="grid size-11 place-items-center rounded-xl border border-[#303550] text-slate-300 lg:hidden"><Command className="size-4"/></button></div>
      </header>
      {mobileNavOpen && <nav aria-label="Primary mobile" className="flex gap-1 overflow-x-auto border-b border-[#23274A] bg-[#101326] p-2 lg:hidden">{items.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setMobileNavOpen(false)} className={`shrink-0 rounded-lg px-3 py-2 text-xs ${pathname === href ? 'bg-indigo-500/20 font-semibold text-indigo-100' : 'text-slate-400'}`}>{label}</Link>)}</nav>}
      <main id="console-main" tabIndex={-1} className="mx-auto min-h-[calc(100vh-76px)] max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
    <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)}/>
  </div>;
}

export default function ConsoleShell({ children }: { children: React.ReactNode }) {
  return <ConsoleToastProvider><ShellContent>{children}</ShellContent></ConsoleToastProvider>;
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, BookOpen, ChevronDown, CircleHelp, FileChartColumn, LayoutDashboard, LogOut, MessageSquare, Users } from 'lucide-react';

const links = [
  { href: '/baseline/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/baseline/admin', label: 'Users', icon: Users },
  { href: '/baseline/content', label: 'Content', icon: BookOpen },
  { href: '/baseline/forum', label: 'Forum', icon: MessageSquare },
  { href: '/baseline/analytics', label: 'Reports', icon: FileChartColumn },
];

export default function BaselineShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-[#0B0D17] text-[#E6E8F5]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[250px] border-r border-[#23274A] bg-[#101222] px-5 py-6 lg:flex lg:flex-col">
        <Link href="/baseline/dashboard" className="mb-9 flex items-center gap-3 text-lg font-bold tracking-wide">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-500/20 text-indigo-300">BL</span>
          <span>BlackLine Matrix</span>
        </Link>
        <div className="mb-7 rounded-xl border border-[#23274A] bg-[#15182B] p-3">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-200">MS</div>
            <div className="min-w-0"><div className="truncate text-sm font-semibold">Muhammad Sami ullah</div><div className="mt-1 text-[10px] tracking-[.18em] text-indigo-300">ADMIN</div></div>
            <ChevronDown className="ml-auto size-4 text-slate-500" />
          </div>
        </div>
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.2em] text-slate-500">Workspace</div>
        <nav className="space-y-1" aria-label="Legacy administration">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return <Link key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${active ? 'bg-indigo-500/15 text-indigo-200' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Icon className="size-4" />{label}
            </Link>;
          })}
        </nav>
        <div className="mt-auto border-t border-[#23274A] pt-4">
          <div className="mb-4 flex items-center gap-2 px-3 text-xs text-slate-500"><CircleHelp className="size-4" /> Need help?</div>
          <Link href="/login" className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-white/5"><LogOut className="size-4" /> Log Out</Link>
        </div>
      </aside>
      <div className="min-h-screen lg:pl-[250px]">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-[#23274A] bg-[#0B0D17]/95 px-6 backdrop-blur">
          <div className="text-sm text-slate-400">Administration <span className="px-2 text-slate-700">/</span><span className="text-slate-200">{links.find((item) => item.href === pathname)?.label ?? 'Dashboard'}</span></div>
          <div className="flex items-center gap-3 text-xs text-slate-500"><Activity className="size-4 text-emerald-400" /> Operational <span className="mx-2 h-5 w-px bg-[#23274A]" /> <span className="grid size-8 place-items-center rounded-full bg-[#1B1E32] text-slate-300">MS</span></div>
        </header>
        <main className="mx-auto max-w-[1600px] px-6 py-7">{children}</main>
      </div>
    </div>
  );
}

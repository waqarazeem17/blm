import Link from 'next/link';
import { AdminStoreProvider } from '@/lib/store/adminStore';

const nav = [
  ['/study', 'Study home'],
  ['/study/session', 'Participant session'],
  ['/study/heuristic', 'Heuristic evaluation'],
  ['/study/results', 'Results'],
  ['/study-user', 'User study'],
];

export default function StudyLayout({ children }: { children: React.ReactNode }) {
  return <AdminStoreProvider><div className="min-h-screen bg-[#0B0D17] text-[#E6E8F5]"><header className="sticky top-0 z-30 border-b border-[#23274A] bg-[#0B0D17]/95 px-4 backdrop-blur"><div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-2"><Link href="/study" className="font-display text-sm font-semibold">BLM Study Toolkit</Link><nav aria-label="Study toolkit" className="flex flex-wrap gap-1">{nav.map(([href,label]) => <Link key={href} href={href} className="min-h-11 rounded-lg px-3 py-2.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white">{label}</Link>)}</nav></div></header><main id="study-main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main></div></AdminStoreProvider>;
}

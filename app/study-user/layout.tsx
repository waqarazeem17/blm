import Link from 'next/link';

const nav = [
  ['/study-user', 'Study home'],
  ['/study-user/session', 'Session runner'],
  ['/study-user/results', 'Results'],
];

export default function UserStudyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0B0D17] text-[#E6E8F5]">
      <header className="sticky top-0 z-30 border-b border-[#23274A] bg-[#0B0D17]/95 px-4 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-2">
          <Link href="/study-user" className="font-display text-sm font-semibold">
            BLM User Study
          </Link>
          <nav aria-label="User study toolkit" className="flex flex-wrap gap-1">
            {nav.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="min-h-11 rounded-lg px-3 py-2.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="user-study-main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}

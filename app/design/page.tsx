import Link from 'next/link';

const routes = [
  { x: 65, y: 58, label: 'Overview', href: '/console/dashboard' },
  { x: 250, y: 30, label: 'Users', href: '/console/users' },
  { x: 250, y: 88, label: 'Analytics', href: '/console/analytics' },
  { x: 435, y: 30, label: 'Content', href: '/console/content' },
  { x: 435, y: 88, label: 'Forum', href: '/console/forum' },
  { x: 620, y: 58, label: 'Help', href: '/console/help' },
];
const tokens = [['Background', '#0B0D17'], ['Surface', '#12152A'], ['Border', '#23274A'], ['Text', '#E6E8F5'], ['Muted text', '#A3A8C7'], ['Violet', '#6366F1'], ['Success', '#10B981'], ['Warning', '#F59E0B'], ['Danger', '#EF4444']];
const flows = [
  { id: 'T1', title: 'Change a user role', path: ['Overview', 'Users', 'Search target', 'Change role', 'Choose Mentor', 'Success feedback'] },
  { id: 'T2', title: 'Lock an account', path: ['Users', 'Find target email', 'More → Lock', 'Confirm', 'Status + Undo'] },
  { id: 'T5', title: 'Remove duplicate safely', path: ['Users', 'Review duplicates', 'Identify zero-trade account', 'More → Delete', 'Type email + confirm', 'Undo available'] },
];

export default function DesignPage() {
  return <main className="min-h-screen bg-[#0B0D17] px-4 py-8 text-[#E6E8F5] sm:px-8"><div className="mx-auto max-w-6xl space-y-8">
    <header><p className="text-xs font-semibold uppercase tracking-[.16em] text-indigo-300">Task 2 · Design artifacts</p><h1 className="mt-2 font-display text-3xl font-bold">Navigation and interaction design</h1><p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">The site map and task paths below describe the implemented prototype. Content and Forum are honest placeholders; they do not imply working moderation or publishing features.</p><nav className="mt-4 flex flex-wrap gap-4 text-sm text-indigo-200 underline"><Link href="/wireframes">Low-fidelity wireframes</Link><Link href="/console/dashboard">Console prototype</Link><Link href="/study">Study toolkit</Link></nav></header>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Console site map</h2><p className="mt-1 text-xs text-slate-400">Select a node to open the corresponding route.</p><div className="mt-5 overflow-x-auto"><svg role="img" aria-labelledby="map-title map-desc" viewBox="0 0 760 150" className="min-w-[680px] w-full"><title id="map-title">Console navigation map</title><desc id="map-desc">Overview connects to Users, Analytics, Content, Forum and Help.</desc><g stroke="#A3A8C7" strokeWidth="2"><path d="M150 75H215V45H250M215 75V103H250M390 45H435M390 103H435M575 45H600V75H620M575 103H600V75"/></g>{routes.map(({x,y,label,href})=><a key={label} href={href}><rect x={x} y={y} width="145" height="42" rx="9" fill="#20243A" stroke="#7D85BA" strokeWidth="2"/><text x={x+72} y={y+26} textAnchor="middle" fill="#E6E8F5" fontSize="14">{label}</text></a>)}</svg></div><pre className="mt-4 overflow-x-auto rounded-lg bg-[#0F1223] p-4 text-xs text-slate-300">{`flowchart LR\n  Overview --> Users\n  Overview --> Analytics\n  Overview --> Content\n  Overview --> Forum\n  Overview --> Help\n  Users --> UserDetail\n  Users --> RoleDialog\n  Users --> LockConfirm\n  Users --> DeleteConfirm\n  Analytics --> ChartTables`}</pre></section>

    <section className="grid gap-4 lg:grid-cols-3">{flows.map((flow) => <article key={flow.id} className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><p className="text-xs font-semibold tracking-widest text-indigo-300">{flow.id}</p><h2 className="mt-1 font-semibold">{flow.title}</h2><ol className="mt-4 space-y-2">{flow.path.map((step,index)=><li key={step} className="flex items-start gap-3 text-xs"><span className="grid size-6 shrink-0 place-items-center rounded-full border border-[#4A5075] font-mono">{index+1}</span><span className="pt-1 text-slate-300">{step}</span></li>)}</ol><pre className="mt-4 overflow-x-auto rounded-lg bg-[#0F1223] p-3 text-[11px] text-slate-400">{`flowchart TD\n  ${flow.path.map((step,index)=>`${index===0?'START':`S${index}`} --> ${index===flow.path.length-1?'DONE':`S${index+1}`}["${step}"]`).join('\n  ')}`}</pre></article>)}</section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Design tokens</h2><p className="mt-1 text-xs text-slate-400">Dark obsidian and violet remain the brand base. Body text uses 16px defaults; compact labels and controls do not fall below 12px in the console.</p><div className="mt-4 grid gap-2 sm:grid-cols-3">{tokens.map(([name,value])=><div key={name} className="flex items-center gap-3 rounded-lg border border-[#292D48] p-3"><span className="size-9 rounded border border-white/20" style={{backgroundColor:value}}/><span><strong className="block text-xs">{name}</strong><code className="text-xs text-slate-400">{value}</code></span></div>)}</div><p className="mt-4 text-xs text-slate-500">Contrast ratios and verified accessibility findings are documented after the automated axe run in <code>docs/accessibility-report.md</code>.</p></section>
  </div></main>;
}

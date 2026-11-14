const glossary = [
  ['Node', 'User account'],
  ['Fleet', 'Users'],
  ['Pending Ease', 'Pending Reviews'],
  ['Forum Pulse', 'Active Forum Threads'],
  ['Knowledge Nodes', 'Learning content'],
  ['System Sentinel', 'System Health'],
  ['Institutional Actions', 'Quick Actions'],
];

export default function ConsoleHelpPage() {
  return <div className="mx-auto max-w-3xl space-y-6"><section><p className="mb-1 text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Reference</p><h2 className="font-display text-2xl font-bold">Language guide</h2><p className="mt-2 text-sm text-slate-400">Legacy labels are listed here to make the transition clear. The console uses plain language first.</p></section><div className="overflow-hidden rounded-2xl border border-[#23274A] bg-[#12152A]"><table className="w-full text-left text-sm"><thead className="border-b border-[#23274A] bg-[#171A30] text-xs text-slate-400"><tr><th scope="col" className="px-5 py-3">Legacy term</th><th scope="col" className="px-5 py-3">Plain-language label</th></tr></thead><tbody>{glossary.map(([oldLabel, newLabel]) => <tr key={oldLabel} className="border-b border-[#23274A] last:border-0"><th scope="row" className="px-5 py-4 font-medium text-slate-300">{oldLabel}</th><td className="px-5 py-4 text-indigo-100">{newLabel}</td></tr>)}</tbody></table></div></div>;
}

'use client';

import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, RefreshCw, TriangleAlert, XCircle } from 'lucide-react';
import { getMockHealth, type HealthStatus } from '@/lib/mock/health';
import { useAdminStore } from '@/lib/store/adminStore';

const statusText: Record<HealthStatus, string> = { healthy: 'All systems healthy', degraded: 'High latency', down: 'Service down' };
const statusIcon = { healthy: CheckCircle2, degraded: TriangleAlert, down: XCircle };

export default function SystemHealth() {
  const { state } = useAdminStore();
  const health = getMockHealth(state.healthOverride ?? undefined);
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);
  const checkedAt = refreshedAt ?? health.services[0]?.lastChecked ?? new Date().toISOString();
  const [refreshCount, setRefreshCount] = useState(0);
  const [open, setOpen] = useState(false);
  const Icon = statusIcon[health.overall];

  useEffect(() => {
    const timer = setInterval(() => setRefreshedAt(new Date().toISOString()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return <div className="relative">
    <button type="button" aria-expanded={open} aria-controls="system-health-popover" onClick={() => setOpen((value) => !value)} className="flex min-h-11 items-center gap-2 rounded-xl border border-[#2A3150] bg-[#12162A] px-3 text-xs font-medium text-[#E6E8F5] hover:border-[#5965B8]"><Icon className={`size-4 ${health.overall === 'healthy' ? 'text-emerald-300' : health.overall === 'degraded' ? 'text-amber-300' : 'text-rose-300'}`} aria-hidden="true"/><span className="hidden sm:inline">{statusText[health.overall]}</span><span className="sr-only sm:hidden">System status: {statusText[health.overall]}</span></button>
    {open && <div id="system-health-popover" role="region" aria-label="System health details" className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-[#343958] bg-[#15182B] p-5 shadow-2xl shadow-black/50"><div className="flex items-start justify-between"><div><div className="text-sm font-semibold">System Health</div><p className="mt-1 text-xs text-slate-500">Mock service status for this prototype</p></div><Activity className="size-5 text-indigo-300" aria-hidden="true"/></div><div className="mt-4 space-y-2">{health.services.map((service) => { const ServiceIcon = statusIcon[service.status]; return <div key={service.name} className="flex items-center gap-3 rounded-xl border border-[#292D48] bg-[#101326] p-3"><ServiceIcon className={`size-4 ${service.status === 'healthy' ? 'text-emerald-300' : service.status === 'degraded' ? 'text-amber-300' : 'text-rose-300'}`} aria-hidden="true"/><span className="flex-1 text-sm">{service.name}</span><span className="text-xs text-slate-400">{statusText[service.status]}</span><span className="w-14 text-right font-mono text-xs text-slate-500">{service.latencyMs} ms</span></div>; })}</div><div className="mt-3 text-[11px] text-slate-500">Last checked: {new Date(checkedAt).toLocaleTimeString()}</div><button type="button" onClick={() => { setRefreshedAt(new Date().toISOString()); setRefreshCount((count) => count + 1); }} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#343958] text-sm text-slate-200 hover:bg-white/5"><RefreshCw className="size-4" aria-hidden="true"/>Refresh{refreshCount > 0 ? ` · ${refreshCount}` : ''}</button></div>}
  </div>;
}

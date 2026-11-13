"use client";

import {
  CheckCircle2,
  Copy,
  Link2,
  Link2Off,
  Plug,
  RefreshCw,
  Terminal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import type { Mt5Status } from "@/lib/mt5";
import { timeAgo } from "@/lib/time";

export default function Mt5ConnectionCard({ initialStatus }: { initialStatus: Mt5Status }) {
  const { toast } = useToast();
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [form, setForm] = useState({ login: "", server: "", name: "" });
  const [busy, setBusy] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const configured = status.login != null;

  const connect = async () => {
    if (!form.login.trim() || !form.server.trim()) return toast("Account number and server are required.");
    setBusy(true);
    const res = await fetch("/api/mt5/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (!res.ok) return toast("Could not save connection.");
    const { status: next } = await res.json();
    setStatus(next);
    toast("MetaTrader account linked. Run the bridge to sync.");
  };

  const disconnect = async () => {
    setBusy(true);
    await fetch("/api/mt5/disconnect", { method: "POST" });
    setBusy(false);
    setStatus({
      connected: false,
      login: null,
      server: null,
      name: null,
      currency: "USD",
      balance: 0,
      equity: 0,
      leverage: null,
      lastSyncAt: null,
      syncToken: null,
    });
    toast("MetaTrader disconnected.");
  };

  const refresh = async () => {
    setBusy(true);
    const res = await fetch("/api/mt5/account");
    setBusy(false);
    if (res.ok) {
      setStatus((await res.json()).status);
      router.refresh();
    }
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    toast(`${label} copied.`);
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const command = [
    `set BLM_URL=${origin}`,
    `set BLM_TOKEN=${status.syncToken ?? "<token>"}`,
    `set MT5_LOGIN=${status.login ?? "<account>"}`,
    `set MT5_SERVER=${status.server ?? "<server>"}`,
    `set MT5_PASSWORD=<your-mt5-password>`,
    `python scripts/mt5_bridge.py --loop 60`,
  ].join("\n");

  // ── setup state ────────────────────────────────────────────
  if (!configured) {
    return (
      <div className="rounded-card panel-terminal p-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-ctl bg-accent/10 text-accent">
            <Plug className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold">Connect MetaTrader 5</h2>
            <p className="text-xs text-muted">Auto-sync your real trades, balance & equity.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Field label="Account Number" value={form.login} onChange={(v) => setForm((f) => ({ ...f, login: v }))} placeholder="e.g. 51234567" />
          <Field label="Broker Server" value={form.server} onChange={(v) => setForm((f) => ({ ...f, server: v }))} placeholder="e.g. ICMarkets-Demo" />
          <Field label="Nickname (optional)" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="My live account" />
        </div>
        <button
          type="button"
          onClick={connect}
          disabled={busy}
          className="mt-4 flex h-10 items-center gap-2 rounded-ctl bg-accent px-4 text-sm font-medium text-white hover:brightness-110 disabled:opacity-60"
        >
          <Link2 className="size-4" /> Link Account
        </button>
      </div>
    );
  }

  // ── configured / connected state ───────────────────────────
  return (
    <div className="rounded-card panel-terminal p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex size-9 items-center justify-center rounded-ctl ${
              status.connected ? "bg-up/10 text-up" : "bg-accent/10 text-accent"
            }`}
          >
            {status.connected ? <CheckCircle2 className="size-4" /> : <Plug className="size-4" />}
          </span>
          <div>
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold">
              MetaTrader 5
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                  status.connected ? "border-up/30 bg-up/10 text-up" : "border-line text-muted"
                }`}
              >
                {status.connected ? "Live" : "Awaiting sync"}
              </span>
            </h2>
            <p className="font-mono text-xs text-muted">
              #{status.login} · {status.server}
              {status.lastSyncAt ? ` · synced ${timeAgo(status.lastSyncAt)}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={busy}
            className="flex h-9 items-center gap-1.5 rounded-ctl border border-line px-3 text-sm text-muted hover:border-white/20 hover:text-text"
          >
            <RefreshCw className="size-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={disconnect}
            disabled={busy}
            className="flex h-9 items-center gap-1.5 rounded-ctl border border-line px-3 text-sm text-down hover:bg-down/10"
          >
            <Link2Off className="size-3.5" /> Disconnect
          </button>
        </div>
      </div>

      {/* live account figures */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Figure label="Balance" value={`${status.balance.toLocaleString()} ${status.currency}`} />
        <Figure label="Equity" value={`${status.equity.toLocaleString()} ${status.currency}`} />
        <Figure label="Leverage" value={status.leverage ? `1:${status.leverage}` : "—"} />
        <Figure label="Status" value={status.connected ? "Synced" : "Pending"} tone={status.connected ? "up" : "muted"} />
      </div>

      {/* bridge instructions */}
      <details className="mt-4 rounded-ctl border border-line bg-bg/40">
        <summary className="flex cursor-pointer items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-text">
          <Terminal className="size-4 text-accent" />
          Run the sync bridge
        </summary>
        <div className="border-t border-line px-3.5 py-3">
          <p className="mb-2 text-xs text-muted">
            Install once: <code className="rounded bg-surface px-1 font-mono text-[11px]">pip install MetaTrader5 requests</code>.
            Keep your MT5 terminal open and logged in, then run this from the project folder (Windows):
          </p>
          <div className="relative">
            <pre className="scroll-terminal overflow-x-auto rounded-ctl bg-bg p-3 font-mono text-[11px] leading-relaxed text-muted">
              {command}
            </pre>
            <button
              type="button"
              onClick={() => copy(command, "Command")}
              className="absolute top-2 right-2 flex items-center gap-1 rounded border border-line bg-surface px-2 py-1 text-[10px] text-muted hover:text-text"
            >
              <Copy className="size-3" /> Copy
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[11px] text-muted">Sync token:</span>
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
              {showToken ? status.syncToken : "blm_mt5_••••••••••••"}
            </code>
            <button type="button" onClick={() => setShowToken((s) => !s)} className="text-[11px] text-accent hover:underline">
              {showToken ? "hide" : "reveal"}
            </button>
          </div>
        </div>
      </details>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none placeholder:text-muted/50 focus:border-accent/60"
      />
    </label>
  );
}

function Figure({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "up" | "muted" }) {
  return (
    <div className="rounded-ctl border border-line bg-surface/50 px-3 py-2.5">
      <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className={`mt-0.5 font-mono text-sm font-medium ${tone === "up" ? "text-up" : tone === "muted" ? "text-muted" : "text-text"}`}>
        {value}
      </p>
    </div>
  );
}

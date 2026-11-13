"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Sparkline } from "@/components/ui/charts";
import { useToast } from "@/components/ui/Toast";
import { computeStats, DIRECTIONS, SESSIONS, TIMEFRAMES } from "@/lib/trades";
import type { ClientTrade } from "@/lib/types";

type StatusFilter = "all" | "wins" | "losses" | "open";
type SortKey = "recent" | "profit" | "symbol";

const EMPTY_FORM = {
  symbol: "",
  timeframe: "H1",
  direction: "BUY",
  entryPrice: "",
  exitPrice: "",
  stopLoss: "",
  takeProfit: "",
  riskReward: "",
  netPnl: "",
  session: "",
  ictModel: "",
  lotSize: "",
  riskPercent: "",
  screenshotUrl: "",
  analysis: "",
  psychology: "",
  notes: "",
  executedAt: "",
};

type FormState = typeof EMPTY_FORM;

function toForm(t: ClientTrade): FormState {
  return {
    symbol: t.symbol,
    timeframe: t.timeframe ?? "H1",
    direction: t.direction,
    entryPrice: String(t.entryPrice ?? ""),
    exitPrice: t.exitPrice != null ? String(t.exitPrice) : "",
    stopLoss: t.stopLoss != null ? String(t.stopLoss) : "",
    takeProfit: t.takeProfit != null ? String(t.takeProfit) : "",
    riskReward: t.riskReward != null ? String(t.riskReward) : "",
    netPnl: t.netPnl != null ? String(t.netPnl) : "",
    session: t.session ?? "",
    ictModel: t.ictModel ?? "",
    lotSize: t.lotSize != null ? String(t.lotSize) : "",
    riskPercent: t.riskPercent != null ? String(t.riskPercent) : "",
    screenshotUrl: t.screenshotUrl ?? "",
    analysis: t.analysis ?? "",
    psychology: t.psychology ?? "",
    notes: t.notes ?? "",
    executedAt: t.executedAt.slice(0, 16),
  };
}

const num = (v: string) => (v.trim() === "" ? null : Number(v));

export default function TradesView({ initialTrades }: { initialTrades: ClientTrade[] }) {
  const { toast } = useToast();
  const [trades, setTrades] = useState(initialTrades);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientTrade | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => computeStats(trades), [trades]);

  const visible = useMemo(() => {
    let list = [...trades];
    if (search.trim()) {
      const q = search.trim().toUpperCase();
      list = list.filter((t) => t.symbol.includes(q));
    }
    if (status !== "all") {
      list = list.filter((t) => {
        if (status === "wins") return t.result === "WIN";
        if (status === "losses") return t.result === "LOSS";
        return t.result === "OPEN" || t.result == null;
      });
    }
    list.sort((a, b) => {
      if (sort === "profit") return (b.netPnl ?? 0) - (a.netPnl ?? 0);
      if (sort === "symbol") return a.symbol.localeCompare(b.symbol);
      return new Date(b.executedAt).getTime() - new Date(a.executedAt).getTime();
    });
    return list;
  }, [trades, search, status, sort]);

  const set = (k: keyof FormState) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, executedAt: new Date().toISOString().slice(0, 16) });
    setModalOpen(true);
  };
  const openEdit = (t: ClientTrade) => {
    setEditing(t);
    setForm(toForm(t));
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.symbol.trim()) return toast("Symbol is required.");
    if (num(form.entryPrice) == null) return toast("Entry price is required.");

    // auto-derive net P&L from prices when left blank
    let netPnl = num(form.netPnl);
    const entry = num(form.entryPrice);
    const exit = num(form.exitPrice);
    if (netPnl == null && entry != null && exit != null) {
      const move = form.direction === "SELL" ? entry - exit : exit - entry;
      netPnl = Math.round((move / entry) * 10000) / 100;
    }
    // auto R:R from SL/TP when blank
    let rr = num(form.riskReward);
    const sl = num(form.stopLoss);
    const tp = num(form.takeProfit);
    if (rr == null && entry != null && sl != null && tp != null && entry !== sl) {
      rr = Math.round((Math.abs(tp - entry) / Math.abs(entry - sl)) * 100) / 100;
    }

    const payload = {
      symbol: form.symbol,
      timeframe: form.timeframe,
      direction: form.direction,
      entryPrice: entry,
      exitPrice: exit,
      stopLoss: sl,
      takeProfit: tp,
      riskReward: rr,
      netPnl,
      session: form.session,
      ictModel: form.ictModel,
      lotSize: num(form.lotSize),
      riskPercent: num(form.riskPercent),
      screenshotUrl: form.screenshotUrl,
      analysis: form.analysis,
      psychology: form.psychology,
      notes: form.notes,
      executedAt: form.executedAt ? new Date(form.executedAt).toISOString() : undefined,
    };

    setSaving(true);
    const res = await fetch(editing ? `/api/trades/${editing.id}` : "/api/trades", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) return toast("Could not save the trade.");
    const { trade } = await res.json();
    const client: ClientTrade = { ...trade, executedAt: new Date(trade.executedAt).toISOString() };
    setTrades((prev) =>
      editing ? prev.map((t) => (t.id === client.id ? client : t)) : [client, ...prev]
    );
    setModalOpen(false);
    toast(editing ? "Trade updated." : "Trade logged.");
  };

  const handleDelete = async (t: ClientTrade) => {
    setTrades((prev) => prev.filter((x) => x.id !== t.id));
    const res = await fetch(`/api/trades/${t.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Could not delete — restoring.");
      setTrades((prev) => [t, ...prev]);
    } else {
      toast("Trade removed.");
    }
  };

  return (
    <div>
      {/* stat tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total Trades" value={String(stats.total)} hint={`${stats.closed} closed`} />
        <StatTile
          label="Win Rate"
          value={`${stats.winRate}%`}
          hint={`${stats.wins}W / ${stats.losses}L`}
          tone={stats.winRate >= 50 ? "up" : "down"}
        />
        <StatTile
          label="Net Profit"
          value={`${stats.netProfit > 0 ? "+" : ""}${stats.netProfit}%`}
          tone={stats.netProfit >= 0 ? "up" : "down"}
          spark={stats.equityCurve.map((p) => p.value)}
        />
        <StatTile label="Avg R:R" value={stats.avgRR != null ? `1:${stats.avgRR}` : "N/A"} tone="accent" />
      </div>

      {/* toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-card panel-terminal p-3 sm:flex-row sm:items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search symbol…"
          className="h-9 flex-1 rounded-ctl border border-line bg-surface px-3 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent/50"
        />
        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="h-9 rounded-ctl border border-line bg-surface px-2.5 text-sm text-text outline-none focus:border-accent/50"
          >
            <option value="all">All Results</option>
            <option value="wins">Wins Only</option>
            <option value="losses">Losses Only</option>
            <option value="open">Open Only</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-9 rounded-ctl border border-line bg-surface px-2.5 text-sm text-text outline-none focus:border-accent/50"
          >
            <option value="recent">Newest First</option>
            <option value="profit">Highest P&L</option>
            <option value="symbol">Symbol A–Z</option>
          </select>
          <button
            type="button"
            onClick={openNew}
            className="flex h-9 items-center gap-1.5 rounded-ctl bg-accent px-3 text-sm font-medium text-white transition-[filter] hover:brightness-110"
          >
            <Plus className="size-4" /> <span className="hidden sm:inline">New Trade</span>
          </button>
        </div>
      </div>

      {/* table */}
      <div className="mt-4 overflow-hidden rounded-card panel-terminal">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-display text-sm font-semibold">Trade History</h2>
          <span className="font-mono text-xs text-muted">{visible.length} records</span>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <TrendingUp className="size-7 text-muted" aria-hidden />
            <p className="text-sm text-muted">
              {trades.length === 0
                ? "No trades logged yet. Record your first execution to unlock analytics."
                : "No trades match these filters."}
            </p>
          </div>
        ) : (
          <div className="scroll-terminal overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[10px] tracking-wider text-muted uppercase">
                  <Th>Date</Th>
                  <Th>Symbol</Th>
                  <Th>Dir</Th>
                  <Th>Result</Th>
                  <Th className="text-right">Net P&L</Th>
                  <Th className="text-right">R:R</Th>
                  <Th>Session</Th>
                  <Th>ICT Model</Th>
                  <Th className="text-right">Risk%</Th>
                  <Th className="text-right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((t) => (
                  <tr key={t.id} className="border-b border-line/60 transition-colors hover:bg-white/[.02]">
                    <Td className="font-mono text-xs text-muted whitespace-nowrap">
                      {new Date(t.executedAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </Td>
                    <Td className="font-medium">
                      <span className="flex items-center gap-1.5">
                        {t.symbol}
                        {t.source === "MT5" && (
                          <span className="rounded border border-accent/30 bg-accent/10 px-1 py-0.5 font-mono text-[9px] font-semibold tracking-wide text-accent">
                            MT5
                          </span>
                        )}
                      </span>
                    </Td>
                    <Td>
                      <span
                        className={`inline-flex items-center gap-0.5 font-mono text-xs ${
                          t.direction === "SELL" ? "text-down" : "text-up"
                        }`}
                      >
                        {t.direction === "SELL" ? (
                          <ArrowDownRight className="size-3.5" />
                        ) : (
                          <ArrowUpRight className="size-3.5" />
                        )}
                        {t.direction}
                      </span>
                    </Td>
                    <Td>
                      <ResultBadge result={t.result} />
                    </Td>
                    <Td
                      className={`text-right font-mono ${
                        (t.netPnl ?? 0) > 0 ? "text-up" : (t.netPnl ?? 0) < 0 ? "text-down" : "text-muted"
                      }`}
                    >
                      {t.netPnl != null ? `${t.netPnl > 0 ? "+" : ""}${t.netPnl}%` : "—"}
                    </Td>
                    <Td className="text-right font-mono text-muted">
                      {t.riskReward != null ? `1:${t.riskReward}` : "—"}
                    </Td>
                    <Td className="text-muted">{t.session ?? "—"}</Td>
                    <Td className="text-muted">{t.ictModel ?? "—"}</Td>
                    <Td className="text-right font-mono text-muted">
                      {t.riskPercent != null ? `${t.riskPercent}%` : "—"}
                    </Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          aria-label="Edit trade"
                          className="flex size-7 items-center justify-center rounded-ctl text-muted transition-colors hover:bg-white/[.06] hover:text-accent"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(t)}
                          aria-label="Delete trade"
                          className="flex size-7 items-center justify-center rounded-ctl text-muted transition-colors hover:bg-down/10 hover:text-down"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TradeModal
        open={modalOpen}
        editing={!!editing}
        form={form}
        set={set}
        saving={saving}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}

function StatTile({
  label,
  value,
  hint,
  tone = "default",
  spark,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "up" | "down" | "accent";
  spark?: number[];
}) {
  const color =
    tone === "up" ? "text-up" : tone === "down" ? "text-down" : tone === "accent" ? "text-accent" : "text-text";
  return (
    <div className="relative overflow-hidden rounded-card panel-terminal p-4">
      <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className={`mt-1.5 font-display text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      {hint && <p className="mt-0.5 font-mono text-[11px] text-muted">{hint}</p>}
      {spark && spark.length > 1 && (
        <div className="pointer-events-none absolute right-2 bottom-2 opacity-70">
          <Sparkline data={spark} width={70} height={26} color="var(--color-up)" />
        </div>
      )}
    </div>
  );
}

function ResultBadge({ result }: { result: string | null }) {
  const map: Record<string, string> = {
    WIN: "border-up/30 bg-up/10 text-up",
    LOSS: "border-down/30 bg-down/10 text-down",
    BREAKEVEN: "border-line bg-white/[.04] text-muted",
    OPEN: "border-accent/30 bg-accent/10 text-accent",
  };
  const r = result ?? "OPEN";
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${map[r] ?? map.OPEN}`}>
      {r}
    </span>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <th className={`px-4 py-2.5 font-semibold ${className}`}>{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className}`}>{children}</td>;
}

function TradeModal({
  open,
  editing,
  form,
  set,
  saving,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: boolean;
  form: FormState;
  set: (k: keyof FormState) => (v: string) => void;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-card border border-line bg-panel sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[88vh] sm:w-[min(46rem,94vw)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-card"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold">
                  {editing ? "Edit Trade" : "New Trade Entry"}
                </h2>
                <p className="text-xs text-muted">Fields marked * are required</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex size-8 items-center justify-center rounded-ctl text-muted hover:bg-white/[.06] hover:text-text"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="scroll-terminal grid flex-1 grid-cols-2 gap-4 overflow-y-auto p-5">
              <Field label="Symbol *" value={form.symbol} onChange={set("symbol")} placeholder="EURUSD" upper />
              <SelectField label="Timeframe" value={form.timeframe} onChange={set("timeframe")} options={TIMEFRAMES} />
              <SelectField
                label="Direction *"
                value={form.direction}
                onChange={set("direction")}
                options={DIRECTIONS}
              />
              <Field label="Executed at" type="datetime-local" value={form.executedAt} onChange={set("executedAt")} />
              <Field label="Entry Price *" value={form.entryPrice} onChange={set("entryPrice")} mono />
              <Field label="Exit Price" value={form.exitPrice} onChange={set("exitPrice")} mono />
              <Field label="Stop Loss" value={form.stopLoss} onChange={set("stopLoss")} mono />
              <Field label="Take Profit" value={form.takeProfit} onChange={set("takeProfit")} mono />
              <Field
                label="Risk:Reward (X)"
                value={form.riskReward}
                onChange={set("riskReward")}
                placeholder="auto from SL/TP"
                mono
              />
              <Field
                label="Net Result %"
                value={form.netPnl}
                onChange={set("netPnl")}
                placeholder="auto from prices"
                mono
              />
              <SelectField
                label="Session"
                value={form.session}
                onChange={set("session")}
                options={SESSIONS}
                allowEmpty
              />
              <Field label="ICT Model" value={form.ictModel} onChange={set("ictModel")} placeholder="e.g. OTE, FVG" />
              <Field label="Lot Size" value={form.lotSize} onChange={set("lotSize")} mono />
              <Field label="Risk %" value={form.riskPercent} onChange={set("riskPercent")} mono />
              <Field
                label="Screenshot URL"
                value={form.screenshotUrl}
                onChange={set("screenshotUrl")}
                className="col-span-2"
              />
              <TextArea label="Analysis Summary" value={form.analysis} onChange={set("analysis")} className="col-span-2" />
              <TextArea
                label="Psychology Notes"
                value={form.psychology}
                onChange={set("psychology")}
                className="col-span-2"
              />
              <TextArea label="Notes" value={form.notes} onChange={set("notes")} className="col-span-2" />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-4">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-ctl border border-line px-4 text-sm text-text hover:bg-white/[.04]"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="h-10 rounded-ctl bg-accent px-5 text-sm font-medium text-white transition-[filter] hover:brightness-110 disabled:opacity-60"
              >
                {saving ? "Saving…" : editing ? "Update Trade" : "Log Trade"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  mono,
  upper,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  mono?: boolean;
  upper?: boolean;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(upper ? e.target.value.toUpperCase() : e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none placeholder:text-muted/50 focus:border-accent/60 focus:shadow-[0_0_0_3px_rgba(168,85,247,.16)] ${
          mono ? "font-mono" : ""
        }`}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  allowEmpty,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  allowEmpty?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent/60"
      >
        {allowEmpty && <option value="">—</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        className="w-full resize-none rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none placeholder:text-muted/50 focus:border-accent/60"
      />
    </label>
  );
}

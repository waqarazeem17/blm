"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useMemo, useState } from "react";

const CONTRACTS = [
  { label: "Forex (100k / lot)", value: 100_000 },
  { label: "Metals / Indices (per unit)", value: 1 },
  { label: "Crypto (per coin)", value: 1 },
];

function fieldRow(
  label: string,
  id: string,
  value: string,
  onChange: (v: string) => void,
  opts?: { suffix?: string; placeholder?: string; hint?: string }
) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase">
        {label}
        {opts?.hint && (
          <span className="rounded-full border border-up/30 bg-up/10 px-1.5 py-0 text-[9px] font-semibold tracking-wide text-up normal-case">
            {opts.hint}
          </span>
        )}
      </span>
      <div className="flex items-center rounded-ctl border border-line bg-surface focus-within:border-accent/60 focus-within:shadow-[0_0_0_3px_rgba(168,85,247,.18)]">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={opts?.placeholder ?? "0"}
          className="w-full bg-transparent px-3 py-2 font-mono text-sm text-text outline-none placeholder:text-muted/50"
        />
        {opts?.suffix && <span className="pr-3 font-mono text-xs text-muted">{opts.suffix}</span>}
      </div>
    </label>
  );
}

export function RiskCalculatorForm({ defaultBalance }: { defaultBalance?: number }) {
  const [balance, setBalance] = useState(defaultBalance != null ? String(defaultBalance) : "10000");
  const [riskPct, setRiskPct] = useState("1");
  const [entry, setEntry] = useState("");
  const [stop, setStop] = useState("");
  const [target, setTarget] = useState("");
  const [contract, setContract] = useState(CONTRACTS[0].value);

  const result = useMemo(() => {
    const bal = Number(balance);
    const risk = Number(riskPct);
    const e = Number(entry);
    const s = Number(stop);
    const t = Number(target);

    if (!Number.isFinite(bal) || !Number.isFinite(risk) || bal <= 0 || risk <= 0) return null;
    const riskAmount = (bal * risk) / 100;

    if (!Number.isFinite(e) || !Number.isFinite(s) || e <= 0 || s <= 0 || e === s) {
      return { riskAmount, stopDistance: null, units: null, lots: null, rr: null, reward: null };
    }
    const stopDistance = Math.abs(e - s);
    const units = riskAmount / stopDistance;
    const lots = units / contract;

    let rr: number | null = null;
    let reward: number | null = null;
    if (Number.isFinite(t) && t > 0 && t !== e) {
      const rewardDistance = Math.abs(t - e);
      rr = rewardDistance / stopDistance;
      reward = units * rewardDistance;
    }
    return { riskAmount, stopDistance, units, lots, rr, reward };
  }, [balance, riskPct, entry, stop, target, contract]);

  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {fieldRow("Account balance", "rc-bal", balance, setBalance, {
          suffix: "$",
          hint: defaultBalance != null ? "live from MT5" : undefined,
        })}
        {fieldRow("Risk per trade", "rc-risk", riskPct, setRiskPct, { suffix: "%" })}
        {fieldRow("Entry price", "rc-entry", entry, setEntry)}
        {fieldRow("Stop loss", "rc-stop", stop, setStop)}
        {fieldRow("Take profit", "rc-tp", target, setTarget, { placeholder: "optional" })}
        <label htmlFor="rc-contract" className="block">
          <span className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">
            Instrument
          </span>
          <select
            id="rc-contract"
            value={contract}
            onChange={(e) => setContract(Number(e.target.value))}
            className="w-full rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent/60"
          >
            {CONTRACTS.map((c) => (
              <option key={c.label} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded-card border border-line bg-bg/40 p-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          <Metric label="Risk amount" value={result ? `$${fmt(result.riskAmount)}` : "—"} accent />
          <Metric
            label="Stop distance"
            value={result?.stopDistance != null ? fmt(result.stopDistance, 5) : "—"}
          />
          <Metric
            label="Position size"
            value={result?.units != null ? `${fmt(result.units, 0)} u` : "—"}
          />
          <Metric label="Lots" value={result?.lots != null ? fmt(result.lots, 2) : "—"} />
          <Metric
            label="Risk : Reward"
            value={result?.rr != null ? `1 : ${fmt(result.rr, 2)}` : "—"}
            good={result?.rr != null && result.rr >= 2}
          />
          <Metric
            label="Potential reward"
            value={result?.reward != null ? `$${fmt(result.reward)}` : "—"}
            good={result?.reward != null}
          />
        </div>
      </div>
      <p className="text-[11px] leading-relaxed text-muted">
        Position size = risk amount ÷ stop distance. Lots divide units by the contract size. Always
        confirm pip/point value with your broker before executing.
      </p>
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
  good,
}: {
  label: string;
  value: string;
  accent?: boolean;
  good?: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p
        className={`mt-0.5 font-mono text-lg font-medium tabular-nums ${
          accent ? "text-accent" : good ? "text-up" : "text-text"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export default function RiskCalculatorPanel({
  open,
  onClose,
  defaultBalance,
}: {
  open: boolean;
  onClose: () => void;
  defaultBalance?: number;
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
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-[min(26rem,100vw)] flex-col border-l border-line bg-panel shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold">Risk Calculator</h2>
                <p className="text-xs text-muted">Size every position before you click buy</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex size-8 items-center justify-center rounded-ctl text-muted transition-colors hover:bg-white/[.06] hover:text-text"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="scroll-terminal flex-1 overflow-y-auto p-5">
              <RiskCalculatorForm defaultBalance={defaultBalance} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

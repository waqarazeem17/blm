"use client";

import { useId } from "react";

/**
 * Lightweight, dependency-free SVG charts tuned for the terminal aesthetic.
 * All use viewBox + preserveAspectRatio="none" so they scale fluidly.
 */

const W = 600;
const H = 200;

function smoothPath(points: [number, number][]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

/** Cumulative equity / area curve. Handles values that cross zero. */
export function AreaChart({
  data,
  className = "",
  color = "var(--color-accent)",
  height = 200,
}: {
  data: number[];
  className?: string;
  color?: string;
  height?: number;
}) {
  const rawId = useId();
  if (data.length === 0) return null;
  const gid = `grad${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const min = Math.min(0, ...data);
  const max = Math.max(0, ...data);
  const range = max - min || 1;
  const stepX = data.length > 1 ? W / (data.length - 1) : 0;
  const y = (v: number) => H - ((v - min) / range) * H;
  const points: [number, number][] = data.map((v, i) => [i * stepX, y(v)]);
  const line = smoothPath(points);
  const area = `${line} L ${points[points.length - 1][0]} ${H} L ${points[0][0]} ${H} Z`;
  const zeroY = y(0);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      style={{ height, width: "100%" }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: color }} stopOpacity="0.35" />
          <stop offset="100%" style={{ stopColor: color }} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* horizontal gridlines */}
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      {/* zero baseline */}
      {min < 0 && (
        <line x1="0" x2={W} y1={zeroY} y2={zeroY} stroke="rgba(255,255,255,0.18)" strokeDasharray="3 4" strokeWidth="1" />
      )}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" style={{ stroke: color }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Vertical bar chart. Positive bars accent/up, negative bars down-red. */
export function BarChart({
  data,
  className = "",
  height = 200,
  colorPos = "var(--color-up)",
  colorNeg = "var(--color-down)",
}: {
  data: { label?: string; value: number }[];
  className?: string;
  height?: number;
  colorPos?: string;
  colorNeg?: string;
}) {
  if (data.length === 0) return null;
  const values = data.map((d) => d.value);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const range = max - min || 1;
  const y = (v: number) => H - ((v - min) / range) * H;
  const zeroY = y(0);
  const slot = W / data.length;
  const bw = Math.max(2, slot * 0.6);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      style={{ height, width: "100%" }}
    >
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      <line x1="0" x2={W} y1={zeroY} y2={zeroY} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      {data.map((d, i) => {
        const yv = y(d.value);
        const top = Math.min(yv, zeroY);
        const h = Math.abs(yv - zeroY);
        const x = i * slot + (slot - bw) / 2;
        return (
          <rect
            key={i}
            x={x}
            y={top}
            width={bw}
            height={Math.max(h, 0.5)}
            rx="1.5"
            style={{ fill: d.value >= 0 ? colorPos : colorNeg }}
            opacity="0.9"
          />
        );
      })}
    </svg>
  );
}

/** Donut ring showing a 0-100 score with a centred label. */
export function GaugeRing({
  score,
  label,
  size = 160,
  color = "var(--color-accent)",
}: {
  score: number;
  label?: string;
  size?: number;
  color?: string;
}) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <svg viewBox="0 0 140 140" style={{ width: size, height: size }} className="-rotate-90">
      <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        style={{ stroke: color, transition: "stroke-dashoffset 0.6s ease" }}
      />
      {label && (
        <text
          x="70"
          y="70"
          textAnchor="middle"
          dominantBaseline="central"
          transform="rotate(90 70 70)"
          style={{ fill: "var(--color-text)", fontFamily: "var(--font-display)", fontSize: 34, fontWeight: 700 }}
        >
          {label}
        </text>
      )}
    </svg>
  );
}

/** Tiny inline sparkline. */
export function Sparkline({
  data,
  className = "",
  color = "var(--color-accent)",
  width = 120,
  height = 32,
}: {
  data: number[];
  className?: string;
  color?: string;
  width?: number;
  height?: number;
}) {
  if (data.length < 2) return <span className={className} style={{ width, height, display: "inline-block" }} />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  const pts = data.map((v, i) => `${i * stepX},${height - ((v - min) / range) * height}`).join(" ");
  return (
    <svg width={width} height={height} className={className} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={pts} fill="none" style={{ stroke: color }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Horizontal progress meter for a labelled 0-100 value. */
export function Meter({ value, color = "var(--color-accent)" }: { value: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[.07]">
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

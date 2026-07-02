"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";

// Upward-trending price line, viewBox 600x320
const LINE =
  "M0 252 L28 244 L54 254 L82 230 L106 240 L132 212 L158 224 L186 196 " +
  "L212 206 L240 180 L266 192 L294 160 L320 172 L350 142 L376 154 L404 122 " +
  "L430 134 L460 102 L488 114 L520 84 L546 94 L576 62 L600 50";

const AREA = `${LINE} L600 320 L0 320 Z`;

const PRICE_LABELS = ["68,400", "67,200", "66,000", "64,800"];

type ChartProps = {
  className?: string;
  /** Hide axis price labels (used for the compact auth-panel chart). */
  compact?: boolean;
};

/** The signature "black line" — a self-drawing SVG price chart. */
export default function Chart({ className = "", compact = false }: ChartProps) {
  const reduce = useReducedMotion();
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 600 320"
      className={className}
      role="img"
      aria-label="Upward-trending price chart"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* horizontal gridlines */}
      {[64, 128, 192, 256].map((y, i) => (
        <g key={y}>
          <line x1="0" y1={y} x2="600" y2={y} stroke="var(--color-line)" strokeWidth="1" />
          {!compact && (
            <text
              x="596"
              y={y - 6}
              textAnchor="end"
              className="font-mono"
              fontSize="11"
              fill="var(--color-muted)"
              opacity="0.7"
            >
              {PRICE_LABELS[i]}
            </text>
          )}
        </g>
      ))}

      {/* area fill fades in after the line draws */}
      <motion.path
        d={AREA}
        fill={`url(#${gradientId})`}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: reduce ? 0 : 1.6 }}
      />

      {/* the black line itself — draws over ~2s */}
      <motion.path
        d={LINE}
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, ease: "easeInOut" }}
      />

      {/* pulse at the latest price */}
      <motion.circle
        cx="600"
        cy="50"
        r="4"
        fill="var(--color-accent)"
        initial={reduce ? false : { opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, delay: reduce ? 0 : 1.9 }}
      />
    </svg>
  );
}

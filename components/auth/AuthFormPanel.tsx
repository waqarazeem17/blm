"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Right-hand form column: drifting aurora + a rotating gradient-ring card. */
export default function AuthFormPanel({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();

  return (
    <div className="relative flex items-center justify-center overflow-hidden p-6 py-10 sm:p-10 lg:p-12">
      {/* drifting aurora */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="auth-orb-a absolute -top-16 right-4 size-72 rounded-full opacity-50 blur-3xl"
          style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.30), transparent)" }}
        />
        <div
          className="auth-orb-b absolute -bottom-20 -left-10 size-80 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(closest-side, rgba(224,86,180,0.22), transparent)" }}
        />
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="auth-ring relative w-full max-w-sm"
      >
        <div className="relative overflow-hidden rounded-card border border-line bg-panel/70 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-7">
          {/* top accent hairline */}
          <span
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-70"
            aria-hidden
          />
          {children}
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-4 font-mono text-[11px] text-muted/70">
            <ShieldCheck className="size-3.5 text-accent/70" aria-hidden />
            Secure sign-in · encrypted session
          </div>
        </div>
      </motion.div>
    </div>
  );
}

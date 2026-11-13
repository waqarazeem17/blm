'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, X } from 'lucide-react';

type ToastOptions = { actionLabel?: string; onAction?: () => void; duration?: number };
type ToastItem = { id: number; message: string; options?: ToastOptions };
type ToastContextValue = { toast: (message: string, options?: ToastOptions) => void };

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function useConsoleToast() {
  return useContext(ToastContext);
}

export function ConsoleToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((message: string, options?: ToastOptions) => {
    const id = nextId.current++;
    setItems((current) => [...current, { id, message, options }]);
    timers.current.set(id, setTimeout(() => dismiss(id), options?.duration ?? 5000));
  }, [dismiss]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return <ToastContext.Provider value={{ toast }}>
    {children}
    <div aria-live="polite" aria-relevant="additions" className="fixed bottom-5 right-5 z-[100] flex w-[min(420px,calc(100vw-2.5rem))] flex-col gap-2">
      {items.map(({ id, message, options }) => <div key={id} role="status" className="flex items-center gap-3 rounded-xl border border-[#343958] bg-[#171A2E] px-4 py-3 text-sm text-[#E6E8F5] shadow-xl shadow-black/40">
        <CheckCircle2 className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
        <span className="min-w-0 flex-1">{message}</span>
        {options?.onAction && options.actionLabel && <button onClick={() => { options.onAction?.(); dismiss(id); }} className="min-h-11 rounded-lg px-3 font-semibold text-indigo-200 hover:bg-white/5">{options.actionLabel}</button>}
        <button onClick={() => dismiss(id)} aria-label="Dismiss notification" className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"><X className="size-4" aria-hidden="true" /></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

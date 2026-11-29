"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { contact } from "@/lib/content";

const QUICK_REPLIES = [
  { label: "Need Consultation", message: "Hi! I'd like to book a consultation about BlackLine Matrix." },
  { label: "Join Signals Group", message: "Hi! I'm interested in joining the BlackLine Matrix signals group." },
  { label: "Beginner", message: "Hi! I'm new to trading and want to get started with BlackLine Matrix." },
  { label: "Already Trading", message: "Hi! I'm already trading and want to know how BlackLine Matrix can help me." },
  { label: "Want Mentorship", message: "Hi! I'd like more information about the mentorship program." },
  { label: "Pricing Plans", message: "Hi! Can you share the pricing plans for BlackLine Matrix?" },
  { label: "Portfolio", message: "Hi! I'd like to see the BlackLine Matrix portfolio / track record." },
  { label: "Custom Project", message: "Hi! I have a custom project I'd like to discuss." },
];

const DEFAULT_MESSAGE = "Hello! I'm interested in BlackLine Matrix. Please tell me more.";

function openWhatsApp(message: string) {
  const url = `${contact.whatsappUrl}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.71.45 3.38 1.3 4.86L2 22l5.36-1.4a9.9 9.9 0 0 0 4.68 1.19h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.86 9.86 0 0 0 12.04 2Zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.18.83.85-3.1-.2-.32a8.2 8.2 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 5.83 2.42 8.17 8.17 0 0 1 2.41 5.82c0 4.55-3.7 8.24-8.2 8.24Zm4.52-6.16c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.13-.16.24-.63.8-.78.96-.14.16-.28.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.22-1.46-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.28.37-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.13 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

export default function WhatsAppWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);

  if (pathname.startsWith("/console") || pathname.startsWith("/study")) return null;

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    openWhatsApp(text);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="fixed bottom-24 right-4 z-50 flex w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card border border-line bg-panel shadow-2xl sm:right-6"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3.5 text-white">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/15">
                  <WhatsAppIcon className="size-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold leading-tight">BlackLine Matrix</p>
                  <p className="flex items-center gap-1.5 text-xs text-white/85">
                    <span className="size-1.5 rounded-full bg-emerald-300" />
                    Online
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="flex size-8 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto px-4 py-4">
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-surface px-4 py-3 text-sm text-text">
                👋 Hi there! Welcome to <span className="font-semibold text-emerald-400">BlackLine Matrix</span>. How
                can I help you today?
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply.label}
                    type="button"
                    onClick={() => openWhatsApp(reply.message)}
                    className="rounded-full border border-line px-3 py-2 text-left text-xs font-medium text-text transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/10 hover:text-emerald-300"
                  >
                    {reply.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-line px-3 py-3">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="h-10 flex-1 rounded-full border border-line bg-surface px-4 text-sm text-text outline-none placeholder:text-muted focus:border-emerald-400/50"
              />
              <button
                type="submit"
                aria-label="Send on WhatsApp"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white transition-colors hover:bg-emerald-400"
              >
                <Send className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close WhatsApp chat" : "Chat on WhatsApp"}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-4 z-50 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-2xl shadow-emerald-900/40 sm:right-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ opacity: 0, rotate: -45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 45 }}
              transition={{ duration: 0.15 }}
            >
              <X className="size-6" />
            </motion.span>
          ) : (
            <motion.span
              key="icon"
              initial={{ opacity: 0, rotate: 45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: -45 }}
              transition={{ duration: 0.15 }}
            >
              <WhatsAppIcon className="size-6" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}

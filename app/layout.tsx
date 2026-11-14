import type { Metadata } from "next";
import "./globals.css";
import LenisProvider from "@/components/providers/LenisProvider";
import { ToastProvider } from "@/components/ui/Toast";
import WhatsAppWidget from "@/components/ui/WhatsAppWidget";

// NOTE: Fonts are loaded via CSS @import in globals.css to avoid
// next/font/google network fetches that fail in offline/sandboxed build envs.
// This keeps identical runtime behaviour (Space Grotesk, Inter, JetBrains Mono)
// while allowing `npm run build` to succeed without internet access.

export const metadata: Metadata = {
  title: "BlackLine Matrix — Trading Education, Signals & Community",
  description:
    "Master financial market & crypto trading with expert education, premium signals, and a thriving community. Transform from beginner to profitable trader with BlackLine Matrix.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full"
    >
      <body className="min-h-full flex flex-col">
        <LenisProvider>
          <ToastProvider>{children}</ToastProvider>
        </LenisProvider>
        <WhatsAppWidget />
      </body>
    </html>
  );
}

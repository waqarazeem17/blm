import { randomBytes } from "crypto";
import { prisma } from "@/lib/db";

/** Opaque per-account token the local bridge uses to authenticate sync pushes. */
export function generateSyncToken() {
  return `blm_mt5_${randomBytes(24).toString("hex")}`;
}

/** Resolve the userId for a bridge request from its Bearer sync token. */
export async function userIdFromSyncToken(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;
  const account = await prisma.mt5Account.findUnique({ where: { syncToken: token } });
  return account?.userId ?? null;
}

export type Mt5Status = {
  connected: boolean;
  login: string | null;
  server: string | null;
  name: string | null;
  currency: string;
  balance: number;
  equity: number;
  leverage: number | null;
  lastSyncAt: string | null;
  syncToken: string | null;
};

export function toStatus(account: {
  connected: boolean;
  login: string;
  server: string;
  name: string | null;
  currency: string;
  balance: number;
  equity: number;
  leverage: number | null;
  lastSyncAt: Date | null;
  syncToken: string;
} | null): Mt5Status {
  if (!account) {
    return {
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
    };
  }
  return {
    connected: account.connected,
    login: account.login,
    server: account.server,
    name: account.name,
    currency: account.currency,
    balance: account.balance,
    equity: account.equity,
    leverage: account.leverage,
    lastSyncAt: account.lastSyncAt ? account.lastSyncAt.toISOString() : null,
    syncToken: account.syncToken,
  };
}

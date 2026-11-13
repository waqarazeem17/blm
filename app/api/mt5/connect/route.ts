import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateSyncToken, toStatus } from "@/lib/mt5";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const body = await req.json();
  const login = String(body.login ?? "").trim();
  const server = String(body.server ?? "").trim();
  const name = body.name ? String(body.name).trim() : null;

  if (!login) return NextResponse.json({ error: "MT5 account number is required." }, { status: 400 });
  if (!server) return NextResponse.json({ error: "Broker server is required." }, { status: 400 });

  const existing = await prisma.mt5Account.findUnique({ where: { userId: user.id } });

  const account = await prisma.mt5Account.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      login,
      server,
      name,
      syncToken: generateSyncToken(),
      connected: false,
    },
    update: { login, server, name },
  });

  // Keep the original token unless it was just created.
  return NextResponse.json({ status: toStatus(account), created: !existing });
}

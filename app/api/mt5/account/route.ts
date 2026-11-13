import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toStatus } from "@/lib/mt5";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const account = await prisma.mt5Account.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ status: toStatus(account) });
}

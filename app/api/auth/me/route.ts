import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });

  const { passwordHash: _passwordHash, ...safeUser } = user;
  void _passwordHash;
  return NextResponse.json({ user: safeUser });
}

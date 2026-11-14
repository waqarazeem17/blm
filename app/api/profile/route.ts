import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const body = await req.json();
  const fullName = String(body.fullName ?? "").trim();
  if (!fullName) return NextResponse.json({ error: "Full name is required." }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      fullName,
      alias: body.alias ? String(body.alias).trim() : null,
      gender: body.gender || null,
      country: body.country || null,
      language: body.language || "English",
      timezone: body.timezone || null,
    },
  });

  const { passwordHash: _passwordHash, ...safeUser } = updated;
  void _passwordHash;
  return NextResponse.json({ user: safeUser });
}

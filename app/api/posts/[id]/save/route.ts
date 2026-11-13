import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { id: postId } = await params;
  const existing = await prisma.postSave.findUnique({
    where: { postId_userId: { postId, userId: user.id } },
  });

  if (existing) {
    await prisma.postSave.delete({ where: { id: existing.id } });
  } else {
    await prisma.postSave.create({ data: { postId, userId: user.id } });
  }

  return NextResponse.json({ saved: !existing });
}

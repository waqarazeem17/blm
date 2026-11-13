import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { id: postId } = await params;
  const replies = await prisma.reply.findMany({
    where: { postId },
    orderBy: { createdAt: "asc" },
    include: { user: { select: { fullName: true, role: true } } },
  });

  return NextResponse.json({
    replies: replies.map((r) => ({
      id: r.id,
      content: r.content,
      author: r.user.fullName,
      authorRole: r.user.role,
      authorInitial: r.user.fullName.trim().charAt(0).toUpperCase() || "U",
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { id: postId } = await params;
  const body = await req.json();
  const content = String(body.content ?? "").trim();
  if (!content) return NextResponse.json({ error: "Reply cannot be empty." }, { status: 400 });

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

  const reply = await prisma.reply.create({
    data: { postId, userId: user.id, content },
  });

  return NextResponse.json({
    reply: {
      id: reply.id,
      content: reply.content,
      author: user.fullName,
      authorRole: user.role,
      authorInitial: user.fullName.trim().charAt(0).toUpperCase() || "U",
      createdAt: reply.createdAt.toISOString(),
    },
  });
}

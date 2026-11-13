import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const lessons = await prisma.lesson.findMany({
    where: category && category !== "all" ? { category } : undefined,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ lessons });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (user.role !== "MENTOR" && user.role !== "ADMIN")
    return NextResponse.json({ error: "Only mentors and admins can publish lessons." }, { status: 403 });

  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const youtubeUrl = String(body.youtubeUrl ?? "").trim();
  const category = String(body.category ?? "").trim();
  if (!title || !youtubeUrl || !category)
    return NextResponse.json({ error: "Title, YouTube URL and category are required." }, { status: 400 });

  const lesson = await prisma.lesson.create({
    data: {
      title,
      youtubeUrl,
      category,
      description: body.description ? String(body.description).trim() : null,
      playlist: body.playlist ? String(body.playlist).trim() : null,
      authorId: user.id,
    },
  });
  return NextResponse.json({ lesson });
}

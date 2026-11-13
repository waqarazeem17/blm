import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPosts, type PostFilter } from "@/lib/forum";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const filter = (searchParams.get("filter") ?? "all") as PostFilter;
  const q = searchParams.get("q") ?? "";
  const posts = await getPosts(user.id, filter, q);
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const content = String(body.content ?? "").trim();
  if (!title) return NextResponse.json({ error: "A topic title is required." }, { status: 400 });
  if (!content) return NextResponse.json({ error: "Discussion content is required." }, { status: 400 });

  const post = await prisma.post.create({
    data: { userId: user.id, title, content },
  });

  return NextResponse.json({
    post: {
      id: post.id,
      title: post.title,
      content: post.content,
      author: user.fullName,
      authorRole: user.role,
      authorInitial: user.fullName.trim().charAt(0).toUpperCase() || "U",
      createdAt: post.createdAt.toISOString(),
      replyCount: 0,
      likeCount: 0,
      likedByMe: false,
      savedByMe: false,
    },
  });
}

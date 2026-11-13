import { prisma } from "@/lib/db";

export type ClientPost = {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: string;
  authorInitial: string;
  createdAt: string;
  replyCount: number;
  likeCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
};

export type PostFilter = "all" | "liked" | "replied" | "saved";

/** Fetch posts for the feed, annotated with the current user's like/save state. */
export async function getPosts(userId: string, filter: PostFilter = "all", q = ""): Promise<ClientPost[]> {
  const posts = await prisma.post.findMany({
    where: q.trim()
      ? { OR: [{ title: { contains: q.trim() } }, { content: { contains: q.trim() } }] }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { fullName: true, role: true } },
      _count: { select: { replies: true, likes: true } },
      likes: { where: { userId }, select: { id: true } },
      saves: { where: { userId }, select: { id: true } },
      replies: filter === "replied" ? { where: { userId }, select: { id: true } } : false,
    },
  });

  const shaped = posts.map((p) => ({
    post: {
      id: p.id,
      title: p.title,
      content: p.content,
      author: p.user.fullName,
      authorRole: p.user.role,
      authorInitial: p.user.fullName.trim().charAt(0).toUpperCase() || "U",
      createdAt: p.createdAt.toISOString(),
      replyCount: p._count.replies,
      likeCount: p._count.likes,
      likedByMe: p.likes.length > 0,
      savedByMe: p.saves.length > 0,
    },
    repliedByMe: "replies" in p && Array.isArray(p.replies) ? p.replies.length > 0 : false,
  }));

  let selected = shaped;
  if (filter === "liked") selected = shaped.filter((s) => s.post.likedByMe);
  if (filter === "saved") selected = shaped.filter((s) => s.post.savedByMe);
  if (filter === "replied") selected = shaped.filter((s) => s.repliedByMe);

  return selected.map((s) => s.post);
}

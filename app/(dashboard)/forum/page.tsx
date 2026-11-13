import { redirect } from "next/navigation";
import ForumView from "@/components/dashboard/ForumView";
import { getPosts } from "@/lib/forum";
import { getCurrentUser } from "@/lib/session";

export default async function ForumPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const posts = await getPosts(user.id, "all");
  return <ForumView initialPosts={posts} />;
}

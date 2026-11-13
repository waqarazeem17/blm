import { redirect } from "next/navigation";
import LearnView from "@/components/dashboard/LearnView";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function ResourcesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lessons = await prisma.lesson.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <LearnView
      initialLessons={lessons.map((l) => ({
        id: l.id,
        title: l.title,
        description: l.description,
        category: l.category,
        youtubeUrl: l.youtubeUrl,
        playlist: l.playlist,
        createdAt: l.createdAt.toISOString(),
      }))}
      canPublish={user.role === "MENTOR" || user.role === "ADMIN"}
    />
  );
}

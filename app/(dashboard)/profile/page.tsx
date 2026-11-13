import { redirect } from "next/navigation";
import ProfileView from "@/components/dashboard/ProfileView";
import { getCurrentUser } from "@/lib/session";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <ProfileView
      user={{
        id: user.id,
        fullName: user.fullName,
        alias: user.alias,
        gender: user.gender,
        country: user.country,
        language: user.language,
        timezone: user.timezone,
        emailVerified: user.emailVerified,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
      }}
    />
  );
}

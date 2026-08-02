import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProfileClient } from "@/components/settings/profile-client";

export const metadata = {
  title: 'Profile | Settings | Mufasa CRM'
};


export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("*, logistics_partners(company_name)")
    .eq("id", user.id)
    .single();

  return <ProfileClient user={user} profile={profile || {}} />;
}

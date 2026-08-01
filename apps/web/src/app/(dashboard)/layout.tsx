import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let profileName = "Unknown User";
  let designation = "Staff";

  if (user) {
    const { data: profile } = await supabase
      .from('staff_profiles')
      .select('full_name, role')
      .eq('id', user.id)
      .single();
    
    if (profile) {
      profileName = profile.full_name || user.email || "Unknown User";
      designation = profile.role || "Staff";
    }
  }

  return (
    <DashboardShell profileName={profileName} designation={designation}>
      {children}
    </DashboardShell>
  );
}

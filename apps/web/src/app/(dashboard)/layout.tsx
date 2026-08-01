import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import { hasAccessToRoute, getDefaultRouteForRole } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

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

  // Enforce Route-Level RBAC
  const headersList = await headers();
  // Using x-invoke-path because App Router doesn't expose pathname easily in layouts,
  // or we can just rely on middleware (but we don't have one).
  // A safer fallback is checking if they have ANY access if pathname is hard to get,
  // but let's try to get pathname from x-invoke-path.
  const pathname = headersList.get("x-invoke-path") || "/";
  
  if (!hasAccessToRoute(designation, pathname)) {
    const defaultRoute = getDefaultRouteForRole(designation);
    // Prevent infinite redirect loop
    if (pathname !== defaultRoute) {
      redirect(defaultRoute);
    }
  }

  return (
    <DashboardShell profileName={profileName} designation={designation}>
      {children}
    </DashboardShell>
  );
}

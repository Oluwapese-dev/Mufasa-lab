import { ReactNode } from "react";
import { SidebarHub } from "@/components/layout/sidebar-hub";
import { createClient } from "@/lib/supabase/server";
import { hasAccessToRoute, getDefaultRouteForRole } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export default async function HubLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let profileName = "Unknown User";
  let designation = "Hub Manager";

  if (user) {
    const { data: profile } = await supabase
      .from('staff_profiles')
      .select('full_name, role')
      .eq('id', user.id)
      .single();
    
    if (profile) {
      profileName = profile.full_name || user.email || "Unknown User";
      designation = profile.role || "Hub Manager";
    }
  }

  // Enforce Route-Level RBAC
  const headersList = await headers();
  // We use a prefix /hub/ to approximate the route if x-invoke-path is missing
  const invokePath = headersList.get("x-invoke-path");
  const pathname = invokePath && invokePath.startsWith("/hub") ? invokePath : "/hub/inventory"; // safe fallback for hub
  
  if (!hasAccessToRoute(designation, pathname)) {
    const defaultRoute = getDefaultRouteForRole(designation);
    if (pathname !== defaultRoute && !defaultRoute.startsWith("/hub")) {
      redirect(defaultRoute);
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden selection:bg-purple-500/30">
      {/* Background Orbs (same as main layout) */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/20 blur-[120px] pointer-events-none" />
      
      {/* Sidebar for Hub */}
      <SidebarHub profileName={profileName} designation={designation} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative z-10 p-4 md:p-8">
        <div className="max-w-7xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
}

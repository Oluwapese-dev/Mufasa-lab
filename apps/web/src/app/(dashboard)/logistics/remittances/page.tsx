import { createClient } from "@/lib/supabase/server";
import { RemittancesClient } from "@/components/logistics/remittances-client";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "HQ Central COD Remittance Audit | CRM",
  description: "Audit and verify bank transfer remittances submitted by regional fulfillment hubs.",
};

export default async function RemittancesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch hub remittances with logistics hub info
  const { data: remittances } = await supabase
    .from("hub_remittances")
    .select(`
      id,
      amount,
      status,
      bank_name,
      reference_number,
      created_at,
      logistics_hubs (
        name,
        state
      )
    `)
    .eq('country', currentCountry)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">HQ Central COD Remittance Reconciliation</h1>
        <p className="text-slate-500 mt-1">Audit, approve, or reject Cash on Delivery (COD) bank deposits submitted by regional hubs.</p>
      </div>

      <RemittancesClient remittances={remittances || []} />
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";
import { SegmentsClient } from "@/components/customers/segments-client";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "RFM Customer Segmentation & WhatsApp Marketing | CRM",
  description: "Customer RFM segmentation and 1-click WhatsApp broadcast campaign manager.",
};

export default async function SegmentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch customers with order stats
  const { data: customers } = await supabase
    .from("customers")
    .select(`
      id,
      first_name,
      last_name,
      phone,
      total_spent,
      orders (
        id,
        status,
        total_amount
      )
    `)
    .eq('country', currentCountry)
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Customer RFM Segmentation</h1>
        <p className="text-slate-500 mt-1">Automated Recency-Frequency-Monetary (RFM) customer grouping & 1-click WhatsApp broadcast launcher.</p>
      </div>

      <SegmentsClient customers={customers || []} />
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";
import { AbandonedCartsClient } from "./abandoned-carts-client";
import { cookies } from "next/headers";

export const metadata = {
  title: 'Abandoned Carts | Call Center | Mufasa CRM'
};


export const dynamic = 'force-dynamic';

export default async function AbandonedCartsPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  const { data: carts, error } = await supabase
    .from("abandoned_carts")
    .select(`
      *,
      products:product_id (name)
    `)
    .eq("recovered", false)
    .eq("country", currentCountry)
    .order("last_active_at", { ascending: false });

  if (error) {
    console.error("Error fetching abandoned carts:", error);
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Abandoned Carts</h2>
      </div>
      <p className="text-muted-foreground">
        View partial form submissions that were not completed.
      </p>

      <AbandonedCartsClient initialCarts={carts || []} />
    </div>
  );
}

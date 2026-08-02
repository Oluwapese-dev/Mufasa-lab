import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WordPressClient } from "@/components/settings/wordpress-client";
import { redirect } from "next/navigation";

export const metadata = {
  title: 'Integrations | Settings | Mufasa CRM'
};


export const dynamic = "force-dynamic";

export default async function WordPressIntegrationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch products list for the builder
  const { data: products } = await supabase
    .from("products")
    .select("id, name, sale_price")
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">WordPress & Elementor Sales Funnels</h1>
        <p className="text-slate-500 mt-1">Connect external WordPress landing pages directly to your order fulfillment queue via embeds or webhooks.</p>
      </div>

      <WordPressClient products={products || []} />
    </div>
  );
}

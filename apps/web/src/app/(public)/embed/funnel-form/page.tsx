import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmbedFormClient } from "./embed-form-client";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Order Now | Mufasa Lab",
  description: "Place your order directly via our secure form.",
};

export default async function EmbedFormPage({
  searchParams
}: {
  searchParams: Promise<{ 
    product_id?: string; 
    price?: string; 
    discount?: string; 
    discount_tiers?: string; 
    discount_type?: 'flat' | 'percent';
    redirect_url?: string;
  }>;
}) {
  // Await searchParams as it is a Promise in Next.js 15+ / 16+
  const resolvedParams = await searchParams;
  const productId = resolvedParams.product_id || "";
  const customPriceStr = resolvedParams.price || "";
  const discountTiersStr = resolvedParams.discount_tiers || "";
  const discountType = resolvedParams.discount_type || "percent";
  const redirectUrl = resolvedParams.redirect_url || "";

  let productName = "Selected Product";
  let productPrice = 0;

  if (productId) {
    // Fetch product details using admin client to bypass public RLS select constraints
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("name, sale_price")
      .eq("id", productId)
      .single();

    if (product) {
      productName = product.name;
      productPrice = Number(product.sale_price) || 0;
    }
  }

  const customPrice = customPriceStr ? parseFloat(customPriceStr) : productPrice;

  return (
    <div className="min-h-screen bg-transparent p-2 sm:p-4 flex items-center justify-center font-sans">
      <Card id="mufasa-card-container" className="w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-slate-200 dark:border-white/10 shadow-2xl">
        <CardHeader className="pb-4 border-b border-slate-100 dark:border-white/5 mb-4">
          <CardTitle className="text-xl text-center text-slate-800 dark:text-white">Place Your Order</CardTitle>
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-1">
            Fill in your delivery details below.
          </p>
        </CardHeader>
        <CardContent>
          <EmbedFormClient 
            productId={productId} 
            productName={productName}
            customPrice={customPrice}
            discountTiersStr={discountTiersStr}
            discountType={discountType}
            redirectUrl={redirectUrl}
          />
        </CardContent>
      </Card>
    </div>
  );
}

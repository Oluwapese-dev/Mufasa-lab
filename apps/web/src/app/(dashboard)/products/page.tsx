import { supabase } from "@/lib/supabase";
import { ProductTableClient } from '@/components/products/product-table-client';

export default async function ProductsPage() {
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching products:", error);
  }

  return <ProductTableClient initialProducts={products || []} />;
}

import { createClient } from "@/lib/supabase/server";
import { ProductTableClient } from '@/components/products/product-table-client';

export default async function ProductsPage() {
  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching products:", error);
  }

  const { data: categories, error: categoryError } = await supabase
    .from("categories")
    .select("*")
    .order('name', { ascending: true });

  if (categoryError) {
    console.error("Error fetching categories:", categoryError);
  }

  return <ProductTableClient initialProducts={products || []} initialCategories={categories || []} />;
}

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { ProductTableClient } from '@/components/products/product-table-client';

export const metadata = {
  title: 'Products | Mufasa CRM'
};


export default async function ProductsPage() {
  try {
    const supabase = await createClient();
    const cookieStore = await cookies();
    const currentCountry = cookieStore.get("country")?.value || "Nigeria";

    const { data: products, error } = await supabase
      .from("products")
      .select("*")
      .eq('country', currentCountry)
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

    const { data: types, error: typeError } = await supabase
      .from("product_types")
      .select("*")
      .order('name', { ascending: true });

    if (typeError) {
      console.error("Error fetching types:", typeError);
    }

    return <ProductTableClient initialProducts={products || []} initialCategories={categories || []} initialTypes={types || []} />;
  } catch (err: any) {
    return (
      <div className="p-8 text-red-500">
        <h1 className="text-2xl font-bold">Server Rendering Error</h1>
        <pre className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 rounded-md whitespace-pre-wrap">
          {err.message || String(err)}
          {'\n'}
          {err.stack}
        </pre>
      </div>
    );
  }
}

import { createClient } from "@/lib/supabase/server";
import { CreateOrderForm } from "@/components/orders/create-order-form";
import { cookies } from "next/headers";

export const metadata = {
  title: 'New | Orders | Mufasa CRM'
};


export default async function NewOrderPage() {
  const supabase = await createClient();

  // Fetch all customers for autocomplete
  const { data: customers } = await supabase
    .from("customers")
    .select("id, first_name, last_name, email, phone, whatsapp, address, state")
    .order("created_at", { ascending: false });

  // Fetch all products for autocomplete
  const { data: products } = await supabase
    .from("products")
    .select("id, name, sale_price")
    .order("name", { ascending: true });

  return (
    <CreateOrderForm 
      customers={customers || []} 
      products={products || []} 
    />
  );
}

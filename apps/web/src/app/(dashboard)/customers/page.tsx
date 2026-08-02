import { createClient } from "@/lib/supabase/server";
import { CustomersClient } from "./customers-client";

export const metadata = {
  title: 'Customers | Mufasa CRM'
};


export default async function CustomersPage() {
  const supabase = await createClient();

  const { data: customers, error } = await supabase
    .from("customers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching customers:", error);
  }

  return (
    <div className="max-w-7xl mx-auto h-full p-4 md:p-6 lg:p-8">
      <CustomersClient initialCustomers={customers || []} />
    </div>
  );
}

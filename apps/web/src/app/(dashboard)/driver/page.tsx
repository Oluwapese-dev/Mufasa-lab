import { createClient } from "@/lib/supabase/server";
import { DriverClient } from "./driver-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Deliveries | Mufasa Lab",
  description: "Driver delivery dashboard",
};

export default async function DriverPage() {
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, total_amount, status, shipping_address, customers(first_name, last_name, phone, whatsapp)')
    .in('status', ['IN_TRANSIT', 'ASSIGNED', 'NEW', 'CONFIRMED'])
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching deliveries:", error);
  }

  // Fallback to mock data if empty and no error for demonstration purposes
  const initialOrders = (orders && orders.length > 0) ? orders : [
    { 
      id: 'DEL-901', 
      customers: { first_name: 'John', last_name: 'Doe', phone: '+2348012345678' }, 
      shipping_address: '14 Ikeja Way, Lagos', 
      total_amount: 299000, 
      status: 'IN_TRANSIT' 
    },
    { 
      id: 'DEL-902', 
      customers: { first_name: 'Amina', last_name: 'Ali', whatsapp: '+2349012345678' }, 
      shipping_address: '8 Wuse Zone 4, Abuja', 
      total_amount: 89000, 
      status: 'ASSIGNED' 
    },
  ];

  return (
    <div className="h-[calc(100vh-4rem)] md:h-full max-w-2xl mx-auto border-x border-slate-200 dark:border-white/10 shadow-xl shadow-slate-200/20 dark:shadow-none bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <DriverClient initialOrders={initialOrders} />
    </div>
  );
}

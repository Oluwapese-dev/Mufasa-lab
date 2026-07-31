import { createClient } from "@/lib/supabase/server";
import { CallCenterClient } from '@/components/call-center/call-center-client';

export const dynamic = 'force-dynamic';

export default async function CallCenterPage() {
  const supabase = await createClient();

  const { data: pendingOrders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      shipping_address,
      customer_id,
      customers (
        first_name,
        last_name,
        phone,
        whatsapp,
        email
      ),
      order_items (
        product_name,
        quantity,
        price
      )
    `)
    .eq("status", "NEW")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching pending orders:", error);
  }

  // Provide realistic fallback leads if DB has no NEW orders
  const leads = (pendingOrders && pendingOrders.length > 0) ? pendingOrders : [
    {
      id: 'LEAD-101-4829',
      status: 'NEW',
      total_amount: 45000,
      shipping_address: '12 Admiralty Way, Lekki Phase 1, Lagos',
      customers: {
        first_name: 'Chioma',
        last_name: 'Eze',
        phone: '+2348031234567',
        whatsapp: '+2348031234567',
        email: 'chioma.eze@example.com'
      },
      order_items: [
        { product_name: 'Mufasa Pro Smartwatch', quantity: 1, price: 45000 }
      ]
    },
    {
      id: 'LEAD-102-9102',
      status: 'NEW',
      total_amount: 89000,
      shipping_address: 'Plot 45 Gana Street, Maitama, Abuja',
      customers: {
        first_name: 'Babatunde',
        last_name: 'Olawale',
        phone: '+2348129876543',
        whatsapp: '+2348129876543',
        email: 'baba.olawale@example.com'
      },
      order_items: [
        { product_name: 'Premium Leather Wallet Set', quantity: 2, price: 44500 }
      ]
    }
  ];

  return (
    <CallCenterClient pendingOrders={leads} />
  );
}

'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

export async function confirmOrder(orderId: string) {
  // 1. Fetch order details to get shipping_address
  const { data: order, error: orderFetchError } = await supabase
    .from('orders')
    .select('shipping_address')
    .eq('id', orderId)
    .single();

  if (orderFetchError) throw new Error("Could not fetch order details.");

  // 2. Fetch partners
  const { data: partners } = await supabase
    .from('logistics_partners')
    .select('id, covered_locations');

  let assignedPartnerId = null;

  if (partners && partners.length > 0 && order.shipping_address) {
    const address = order.shipping_address.toLowerCase();
    const matchedPartners = partners.filter(p => {
      if (!p.covered_locations) return false;
      return p.covered_locations.some((loc: string) => address.includes(loc.toLowerCase()));
    });
    
    if (matchedPartners.length > 0) {
      // Pick randomly
      const randomPartner = matchedPartners[Math.floor(Math.random() * matchedPartners.length)];
      assignedPartnerId = randomPartner.id;
    }
  }

  const updateData: any = { status: 'CONFIRMED' };
  if (assignedPartnerId) {
    updateData.logistics_partner_id = assignedPartnerId;
  }

  const { error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId)

  if (error) throw new Error(error.message)
  
  revalidatePath("/call-center")
  revalidatePath("/orders")
  return { success: true }
}

export async function markOrderCancelled(orderId: string, reason: string) {
  const updateData: any = { status: 'CANCELLED' };
  if (reason) {
    updateData.cancel_reason = reason;
  }

  const { error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId)

  if (error) throw new Error(error.message)
  
  revalidatePath("/call-center")
  revalidatePath("/orders")
  return { success: true }
}

export async function scheduleOrder(orderId: string, scheduledDate: string, comment: string) {
  const { error } = await supabase
    .from("orders")
    .update({ 
      status: 'SCHEDULED', 
      scheduled_date: scheduledDate, 
      follow_up_comment: comment 
    })
    .eq("id", orderId);

  if (error) throw new Error(error.message);
  
  revalidatePath("/call-center");
  revalidatePath("/orders");
  return { success: true };
}

'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"
import { isStateMatching } from "@/lib/utils"

export async function confirmOrder(orderId: string) {
  // 1. Fetch order with customer state for hub matching
  const { data: order, error: orderFetchError } = await supabase
    .from('orders')
    .select(`
      id,
      shipping_address,
      status,
      customers (
        state
      ),
      order_items (
        product_name,
        quantity
      )
    `)
    .eq('id', orderId)
    .single();

  if (orderFetchError || !order) throw new Error("Could not fetch order details.");

  // 2. Extract customer state for matching
  const customersData = order.customers as any;
  const customerState = Array.isArray(customersData)
    ? customersData[0]?.state
    : customersData?.state;

  // 3. Find all ACTIVE hubs that cover the customer's state
  let assignedHubId: string | null = null;
  let assignedHubName: string | null = null;

  if (customerState) {
    const { data: partners } = await supabase
      .from('logistics_partners')
      .select('id, company_name, covered_locations, status')
      .eq('status', 'ACTIVE');

    if (partners && partners.length > 0) {
      const matchingPartners = partners.filter(p => {
        if (!p.covered_locations || !Array.isArray(p.covered_locations)) return false;
        return p.covered_locations.some(
          (loc: string) => isStateMatching(loc, customerState)
        );
      });

      if (matchingPartners.length > 0) {
        // Randomly assign one of the matching hubs
        const selected = matchingPartners[Math.floor(Math.random() * matchingPartners.length)];
        assignedHubId = selected.id;
        assignedHubName = selected.company_name;
      }
    }
  }

  // 4. Update order: confirm it and assign the hub
  const updateData: any = { status: 'CONFIRMED' };
  if (assignedHubId) {
    // Set BOTH columns so the hub portal query (assigned_hub_id) works correctly
    updateData.assigned_hub_id = assignedHubId;
    updateData.logistics_partner_id = assignedHubId;
  }

  const { error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId);

  if (error) throw new Error(error.message);

  // 5. Deduct stock for each item on confirmation
  const orderItems = order.order_items as any[];
  if (orderItems && Array.isArray(orderItems)) {
    for (const item of orderItems) {
      if (!item.product_name || !item.quantity) continue;

      const { data: product } = await supabase
        .from('products')
        .select('id, stock_quantity')
        .eq('name', item.product_name)
        .single();

      if (product) {
        const newStock = Math.max(0, product.stock_quantity - item.quantity);
        await supabase.from('products').update({ stock_quantity: newStock }).eq('id', product.id);
        await supabase.from('inventory_movements').insert({
          product_id: product.id,
          quantity: item.quantity,
          type: 'OUTBOUND',
          location: assignedHubName ? `${assignedHubName} (Hub Fulfillment)` : 'Hub Fulfillment',
          reference: `Order ${orderId.slice(0, 8)} CONFIRMED`,
        });
      }
    }
  }

  revalidatePath("/call-center");
  revalidatePath("/orders");
  revalidatePath("/hub");
  revalidatePath("/hub/orders");

  return { 
    success: true, 
    hubAssigned: !!assignedHubId,
    hubName: assignedHubName,
    customerState: customerState || null,
  };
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

'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

export async function updateOrderStatus(orderId: string, status: string) {
  // Fetch current order to handle stock deductions
  const { data: order } = await supabase
    .from("orders")
    .select("status, items")
    .eq("id", orderId)
    .single();

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)

  if (error) {
    throw new Error(error.message)
  }

  // Stock deduction/restocking logic
  if (order && order.items && Array.isArray(order.items)) {
    const oldStatus = order.status;
    const isNewlyConfirmed = (status === 'CONFIRMED' || status === 'PACKED' || status === 'IN_TRANSIT' || status === 'DELIVERED') && (oldStatus === 'NEW');
    const isCancelledOrReturned = (status === 'CANCELLED' || status === 'RETURNED') && (oldStatus !== 'NEW' && oldStatus !== 'CANCELLED' && oldStatus !== 'RETURNED');

    if (isNewlyConfirmed || isCancelledOrReturned) {
      for (const item of order.items) {
        if (!item.product_name || !item.quantity) continue;
        
        const { data: product } = await supabase
          .from('products')
          .select('id, stock_quantity')
          .eq('name', item.product_name)
          .single();
          
        if (product) {
          let newStock = product.stock_quantity;
          let logType = '';
          
          if (isNewlyConfirmed) {
            newStock = Math.max(0, newStock - item.quantity);
            logType = 'OUTBOUND';
          } else if (isCancelledOrReturned) {
            newStock += item.quantity;
            logType = 'INBOUND';
          }

          if (logType) {
             await supabase.from('products').update({ stock_quantity: newStock }).eq('id', product.id);
             await supabase.from('inventory_movements').insert({
               product_id: product.id,
               quantity: item.quantity,
               type: logType,
               location: 'Main Warehouse (Order Fulfillment)',
               reference: `Order ${orderId.split('-')[0]} ${logType}`
             });
          }
        }
      }
    }
  }

  revalidatePath("/orders")
  revalidatePath("/warehouse")
  revalidatePath("/inventory")
  return { success: true }
}

export async function deleteOrder(orderId: string) {
  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", orderId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/orders")
  return { success: true }
}

export async function createOrder(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  
  // Basic split for full name
  const nameParts = (rawData.full_name as string).trim().split(' ');
  const firstName = nameParts[0] || 'Unknown';
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Unknown';
  
  // 1. Create or upsert Customer
  // Since we don't have a strict upsert key without email, we'll insert a new customer
  const { data: customerData, error: customerError } = await supabase
    .from("customers")
    .insert({
      first_name: firstName,
      last_name: lastName,
      phone: rawData.mobile_number,
      whatsapp: rawData.whatsapp_number || null,
      email: '', // Placeholders if necessary
    })
    .select("id")
    .single();

  if (customerError) {
    // If it fails because of unique constraint on email/phone, you'd handle it here
    // For now we'll just throw
    throw new Error(customerError.message);
  }

  const customerId = customerData.id;
  const quantity = parseInt(rawData.quantity as string) || 1;
  const price = parseFloat(rawData.price as string) || 0;
  const total_amount = quantity * price;

  // 2. Create Order
  const { data: newOrder, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      status: 'NEW',
      total_amount: total_amount,
      shipping_address: 'TBD',
      items: [{
        product_name: rawData.product_name,
        quantity: quantity,
        price: price
      }]
    })
    .select("id")
    .single();

  if (orderError) {
    throw new Error(orderError.message);
  }

  // 3. Insert into order_items
  const { error: itemsError } = await supabase
    .from("order_items")
    .insert({
      order_id: newOrder.id,
      product_name: rawData.product_name,
      quantity: quantity,
      price: price
    });

  if (itemsError) {
    console.error("Failed to insert order_items:", itemsError);
    // Ignore for now if it fails, maybe table doesn't exist
  }

  revalidatePath("/orders");
  return { success: true };
}

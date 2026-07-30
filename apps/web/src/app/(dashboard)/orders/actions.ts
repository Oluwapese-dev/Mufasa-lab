'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

export async function updateOrderStatus(orderId: string, status: string) {
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/orders")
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
  const { error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      status: 'NEW',
      total_amount: total_amount,
      shipping_address: 'TBD', // Placeholder since address wasn't explicitly requested
      items: [{
        product_name: rawData.product_name,
        quantity: quantity,
        price: price
      }]
    });

  if (orderError) {
    throw new Error(orderError.message);
  }

  revalidatePath("/orders");
  return { success: true };
}

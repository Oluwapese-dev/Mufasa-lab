'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"
import { isStateMatching } from "@/lib/utils"
import { cookies } from "next/headers"

export async function updateOrderStatus(orderId: string, status: string) {
  // Fetch current order to handle stock deductions and partner assignment
  const { data: order } = await supabase
    .from("orders")
    .select("status, customer_id, order_items(product_name, quantity), customers(state)")
    .eq("id", orderId)
    .single();

  let updatePayload: any = { status };

  if (order) {
    const oldStatus = order.status;
    const isNewlyConfirmed = (status === 'CONFIRMED' || status === 'PACKED' || status === 'IN_TRANSIT' || status === 'DELIVERED') && (oldStatus === 'NEW');

    if (isNewlyConfirmed) {
      // Find matching logistics partner based on customer state
      const customerState = Array.isArray(order.customers) ? (order.customers[0] as any)?.state : (order.customers as any)?.state;
      if (customerState) {
        const { data: partners } = await supabase
          .from("logistics_partners")
          .select("id, region, covered_locations, status")
          .eq("status", "ACTIVE");
          
        if (partners && partners.length > 0) {
          const matchingPartners = partners.filter(p => {
            if (!p.covered_locations || !Array.isArray(p.covered_locations)) return false;
            return p.covered_locations.some((loc: string) => isStateMatching(loc, customerState));
          });

          if (matchingPartners.length > 0) {
            const randomIndex = Math.floor(Math.random() * matchingPartners.length);
            const selectedPartner = matchingPartners[randomIndex];
            updatePayload.assigned_hub_id = selectedPartner.id;
            updatePayload.assigned_partner_id = selectedPartner.id;
          }
        }
      }
    }
  }

  const { error } = await supabase
    .from("orders")
    .update(updatePayload)
    .eq("id", orderId)

  if (error) {
    throw new Error(error.message)
  }

  // Stock deduction/restocking logic
  if (order && order.order_items && Array.isArray(order.order_items)) {
    const oldStatus = order.status;
    const isNewlyConfirmed = (status === 'CONFIRMED' || status === 'PACKED' || status === 'IN_TRANSIT' || status === 'DELIVERED') && (oldStatus === 'NEW');
    const isCancelledOrReturned = (status === 'CANCELLED' || status === 'RETURNED') && (oldStatus !== 'NEW' && oldStatus !== 'CANCELLED' && oldStatus !== 'RETURNED');

    if (isNewlyConfirmed || isCancelledOrReturned) {
      for (const item of order.order_items) {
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
  
  const firstName = (rawData.first_name as string || '').trim();
  const lastName = (rawData.last_name as string || '').trim();
  const email = (rawData.email as string || '').trim();
  const address = (rawData.address as string || '').trim();
  const state = (rawData.state as string || '').trim();
  const providedCustomerId = (rawData.customer_id as string || '').trim();
  
  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  let customerId = providedCustomerId;

  // 1. Create or update Customer
  if (customerId) {
    const { error: customerError } = await supabase
      .from("customers")
      .update({
        first_name: firstName,
        last_name: lastName,
        email: email || null,
        phone: rawData.mobile_number,
        whatsapp: rawData.whatsapp_number || null,
        address: address,
        state: state,
        country: currentCountry
      })
      .eq("id", customerId);

    if (customerError) {
      throw new Error(customerError.message);
    }
  } else {
    const { data: customerData, error: customerError } = await supabase
      .from("customers")
      .insert({
        first_name: firstName,
        last_name: lastName,
        email: email || null,
        phone: rawData.mobile_number,
        whatsapp: rawData.whatsapp_number || null,
        address: address,
        state: state,
        country: currentCountry
      })
      .select("id")
      .single();

    if (customerError) {
      throw new Error(customerError.message);
    }
    customerId = customerData.id;
  }
  const quantity = parseInt(rawData.quantity as string) || 1;
  const price = parseFloat(rawData.price as string) || 0;
  const discount = parseFloat(rawData.discount as string) || 0;
  const total_amount = Math.max(0, (quantity * price) - discount);
  
  const shippingAddress = `${address}, ${state}`;

  // 2. Create Order
  const { data: newOrder, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      status: 'NEW',
      total_amount: total_amount,
      discount: discount,
      shipping_address: shippingAddress,
      country: currentCountry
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
      price: price,
      unit_price: price,
      total_price: price * quantity
    });

  if (itemsError) {
    console.error("Failed to insert order_items:", itemsError);
    // Ignore for now if it fails, maybe table doesn't exist
  }

  revalidatePath("/orders", "page");
  revalidatePath("/(dashboard)/orders", "page");
  return { success: true };
}

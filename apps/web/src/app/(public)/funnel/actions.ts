'use server'

import { supabase } from "@/lib/supabase"
import { z } from "zod"

const leadSubmissionSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().optional(),
  address: z.string().min(5),
  quantity: z.number().min(1),
  productId: z.string(), // We'll hardcode or pass the product ID
  totalAmount: z.number().min(0),
});

export async function submitLead(data: z.infer<typeof leadSubmissionSchema>) {
  const parsed = leadSubmissionSchema.parse(data)
  
  const names = parsed.fullName.split(' ');
  const firstName = names[0];
  const lastName = names.slice(1).join(' ') || 'Unknown';

  // 1. Create or find customer (simplified for lead capture - just create new for now)
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert([{
      first_name: firstName,
      last_name: lastName,
      email: parsed.email || null,
      phone: parsed.phone,
      address: parsed.address
    }])
    .select()
    .single()

  if (customerError) throw new Error(customerError.message)

  // 2. Create Order in 'NEW' status
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert([{
      customer_id: customer.id,
      status: 'NEW',
      total_amount: parsed.totalAmount,
      shipping_address: parsed.address,
    }])
    .select()
    .single()

  if (orderError) throw new Error(orderError.message)

  // Note: We'd typically also insert into an order_items table here.

  return { success: true, orderId: order.id }
}

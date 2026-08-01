'use server'

import { supabaseAdmin } from "@/lib/supabase/admin"
import { z } from "zod"
import { isStateMatching } from "@/lib/utils"

const leadSubmissionSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  whatsapp: z.string().optional().default(""),
  email: z.string().optional(),
  address: z.string().min(5),
  state: z.string().optional().default(""),
  quantity: z.number().min(1),
  productId: z.string(),
  customPrice: z.number().optional().nullable(),
  customDiscount: z.number().optional().default(0),
  totalAmount: z.number().min(0),
});

export async function submitLead(data: z.infer<typeof leadSubmissionSchema>) {
  const parsed = leadSubmissionSchema.parse(data);
  
  const names = parsed.fullName.split(' ');
  const firstName = names[0];
  const lastName = names.slice(1).join(' ') || 'Unknown';

  // 1. Create or find customer using admin client to bypass RLS select failures
  const { data: customer, error: customerError } = await supabaseAdmin
    .from("customers")
    .insert([{
      first_name: firstName,
      last_name: lastName,
      email: parsed.email || null,
      phone: parsed.phone,
      whatsapp: parsed.whatsapp || null,
      address: parsed.address,
      state: parsed.state
    }])
    .select()
    .single();

  if (customerError) throw new Error(customerError.message);

  // 2. Fetch product details to log items and prices
  let productName = "Unknown Product";
  let unitPrice = parsed.customPrice || 0;

  if (parsed.productId) {
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("name, sale_price")
      .eq("id", parsed.productId)
      .single();

    if (product) {
      productName = product.name;
      if (!parsed.customPrice) {
        unitPrice = Number(product.sale_price) || 0;
      }
    }
  }

  // 3. Find matching active logistics partner for hub routing
  let assignedHubId = null;
  if (parsed.state) {
    const { data: partners } = await supabaseAdmin
      .from("logistics_partners")
      .select("id, region, covered_locations, status")
      .eq("status", "ACTIVE");

    if (partners && partners.length > 0) {
      const matchingPartners = partners.filter(p => {
        if (!p.covered_locations || !Array.isArray(p.covered_locations)) return false;
        return p.covered_locations.some((loc: string) => isStateMatching(loc, parsed.state));
      });

      if (matchingPartners.length > 0) {
        const randomIndex = Math.floor(Math.random() * matchingPartners.length);
        assignedHubId = matchingPartners[randomIndex].id;
      }
    }
  }

  // 4. Create Order in 'NEW' status using admin client
  const { data: order, error: orderError } = await supabaseAdmin
    .from("orders")
    .insert([{
      customer_id: customer.id,
      status: 'NEW',
      total_amount: parsed.totalAmount,
      discount: parsed.customDiscount,
      shipping_address: `${parsed.address}${parsed.state ? ", " + parsed.state : ""}`,
      assigned_hub_id: assignedHubId,
      logistics_partner_id: assignedHubId
    }])
    .select()
    .single();

  if (orderError) throw new Error(orderError.message);

  // 5. Insert order item using admin client
  const { error: itemError } = await supabaseAdmin
    .from("order_items")
    .insert({
      order_id: order.id,
      product_name: productName,
      quantity: parsed.quantity,
      unit_price: unitPrice,
      total_price: unitPrice * parsed.quantity,
      price: unitPrice
    });

  if (itemError) throw new Error(itemError.message);

  return { success: true, orderId: order.id };
}

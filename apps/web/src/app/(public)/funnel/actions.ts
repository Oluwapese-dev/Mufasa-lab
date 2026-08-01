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

export async function submitLead(data: z.infer<typeof leadSubmissionSchema>): Promise<{ success: boolean; orderId?: string; error?: string }> {
  try {
    const parsed = leadSubmissionSchema.parse(data);
    
    const names = parsed.fullName.split(' ');
    const firstName = names[0];
    const lastName = names.slice(1).join(' ') || 'Unknown';

    // 1. Find or create customer - handle unique email constraint
    let customer;

    if (parsed.email) {
      // Try to find existing customer by email first
      const { data: existingCustomer } = await supabaseAdmin
        .from("customers")
        .select("id")
        .eq("email", parsed.email)
        .single();

      if (existingCustomer) {
        // Update their details and reuse their record
        const { data: updatedCustomer, error: updateError } = await supabaseAdmin
          .from("customers")
          .update({
            first_name: firstName,
            last_name: lastName,
            phone: parsed.phone,
            whatsapp: parsed.whatsapp || null,
            address: parsed.address,
            state: parsed.state
          })
          .eq("id", existingCustomer.id)
          .select()
          .single();

        if (updateError) {
          console.error("[submitLead] Customer update error:", updateError);
          return { success: false, error: `Customer error: ${updateError.message}` };
        }
        customer = updatedCustomer;
      } else {
        // Email not found - insert new customer
        const { data: newCustomer, error: insertError } = await supabaseAdmin
          .from("customers")
          .insert([{
            first_name: firstName,
            last_name: lastName,
            email: parsed.email,
            phone: parsed.phone,
            whatsapp: parsed.whatsapp || null,
            address: parsed.address,
            state: parsed.state
          }])
          .select()
          .single();

        if (insertError) {
          console.error("[submitLead] Customer insert error:", insertError);
          return { success: false, error: `Customer error: ${insertError.message}` };
        }
        customer = newCustomer;
      }
    } else {
      // No email provided - always insert fresh customer
      const { data: newCustomer, error: insertError } = await supabaseAdmin
        .from("customers")
        .insert([{
          first_name: firstName,
          last_name: lastName,
          email: null,
          phone: parsed.phone,
          whatsapp: parsed.whatsapp || null,
          address: parsed.address,
          state: parsed.state
        }])
        .select()
        .single();

      if (insertError) {
        console.error("[submitLead] Customer insert error:", insertError);
        return { success: false, error: `Customer error: ${insertError.message}` };
      }
      customer = newCustomer;
    }

    // 2. Fetch product details to log items and prices
    let productName = "Unknown Product";
    let unitPrice = parsed.customPrice || 0;

    if (parsed.productId) {
      const { data: product, error: productError } = await supabaseAdmin
        .from("products")
        .select("name, sale_price")
        .eq("id", parsed.productId)
        .single();

      if (productError) {
        console.error("[submitLead] Product fetch error:", productError);
      }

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

    if (orderError) {
      console.error("[submitLead] Order insert error:", orderError);
      return { success: false, error: `Order error: ${orderError.message}` };
    }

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

    if (itemError) {
      console.error("[submitLead] Order item insert error:", itemError);
      return { success: false, error: `Order item error: ${itemError.message}` };
    }

    return { success: true, orderId: order.id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[submitLead] Unexpected error:", msg);
    return { success: false, error: msg };
  }
}

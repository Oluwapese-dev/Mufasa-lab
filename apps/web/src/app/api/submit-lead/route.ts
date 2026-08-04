import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { z } from "zod";
import { isStateMatching } from "@/lib/utils";
import { sendCustomerReceiptEmail, sendNewLeadAlertEmail } from "@/lib/email";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = leadSubmissionSchema.parse(body);
    
    const names = parsed.fullName.split(' ');
    const firstName = names[0];
    const lastName = names.slice(1).join(' ') || 'Unknown';

    let customer;

    if (parsed.email) {
      const { data: existingCustomer } = await supabaseAdmin
        .from("customers")
        .select("id")
        .eq("email", parsed.email)
        .single();

      if (existingCustomer) {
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
          return NextResponse.json({ success: false, error: `Customer error: ${updateError.message}` }, { status: 400, headers: corsHeaders });
        }
        customer = updatedCustomer;
      } else {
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
          return NextResponse.json({ success: false, error: `Customer error: ${insertError.message}` }, { status: 400, headers: corsHeaders });
        }
        customer = newCustomer;
      }
    } else {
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
        return NextResponse.json({ success: false, error: `Customer error: ${insertError.message}` }, { status: 400, headers: corsHeaders });
      }
      customer = newCustomer;
    }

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

    let assignedCallRepId = null;
    const { data: activeReps } = await supabaseAdmin
      .from('call_reps')
      .select('id, auth_user_id, last_assigned_at')
      .eq('is_active', true)
      .order('last_assigned_at', { ascending: true });

    if (activeReps && activeReps.length > 0) {
      const authUserIds = activeReps.map(r => r.auth_user_id).filter(Boolean);
      const { data: staffProfiles } = await supabaseAdmin
        .from('staff_profiles')
        .select('id, role')
        .in('id', authUserIds)
        .eq('role', 'CALL_CENTER_AGENT');

      if (staffProfiles && staffProfiles.length > 0) {
        const agentAuthIds = new Set(staffProfiles.map(s => s.id));
        const validReps = activeReps.filter(r => r.auth_user_id && agentAuthIds.has(r.auth_user_id));
        if (validReps.length > 0) {
          assignedCallRepId = validReps[0].id;
          await supabaseAdmin.from('call_reps').update({ last_assigned_at: new Date().toISOString() }).eq('id', assignedCallRepId);
        }
      }
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert([{
        customer_id: customer.id,
        status: 'NEW',
        total_amount: parsed.totalAmount,
        discount: parsed.customDiscount,
        shipping_address: `${parsed.address}${parsed.state ? ", " + parsed.state : ""}`,
        assigned_hub_id: assignedHubId,
        logistics_partner_id: assignedHubId,
        assigned_call_rep_id: assignedCallRepId
      }])
      .select()
      .single();

    if (orderError) {
      console.error("[submitLead] Order insert error:", orderError);
      return NextResponse.json({ success: false, error: `Order error: ${orderError.message}` }, { status: 400, headers: corsHeaders });
    }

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
      return NextResponse.json({ success: false, error: `Order item error: ${itemError.message}` }, { status: 400, headers: corsHeaders });
    }

    const emailPromises: Promise<any>[] = [];

    if (parsed.email) {
      emailPromises.push(
        sendCustomerReceiptEmail(
          parsed.email,
          parsed.fullName,
          order.id,
          productName,
          parsed.quantity,
          parsed.totalAmount,
          order.shipping_address
        )
      );
    }

    const { data: callReps } = await supabaseAdmin
      .from("staff_profiles")
      .select("email")
      .eq("role", "CALL_CENTER_AGENT");
    
    if (callReps && callReps.length > 0) {
      const repEmails = callReps.map(r => r.email).filter(Boolean);
      if (repEmails.length > 0) {
        emailPromises.push(
          sendNewLeadAlertEmail(
            repEmails,
            parsed.fullName,
            parsed.phone,
            order.id,
            productName,
            parsed.quantity,
            parsed.totalAmount,
            order.shipping_address
          )
        );
      }
    }

    Promise.allSettled(emailPromises).catch(console.error);

    return NextResponse.json({ success: true, orderId: order.id }, { headers: corsHeaders });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[submitLead] Unexpected error:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500, headers: corsHeaders });
  }
}

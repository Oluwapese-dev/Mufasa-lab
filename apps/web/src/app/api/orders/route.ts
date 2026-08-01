import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isStateMatching } from "@/lib/utils";

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

export async function POST(request: Request) {
  try {
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fokhaasnhgourfrqgxbh.supabase.co",
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "fallback_key"
    );

    let rawBody: any = {};
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/x-www-form-urlencoded")) {
      const text = await request.text();
      const params = new URLSearchParams(text);
      rawBody = Object.fromEntries(params.entries());
    } else {
      rawBody = await request.json();
    }

    // Extract fields
    const fullName = rawBody.fullName || rawBody.name || "";
    let firstName = rawBody.first_name || rawBody.firstName || "";
    let lastName = rawBody.last_name || rawBody.lastName || "";
    
    if (!firstName && fullName) {
      const parts = fullName.trim().split(/\s+/);
      firstName = parts[0];
      lastName = parts.slice(1).join(" ") || "Unknown";
    }

    const phone = rawBody.phone || rawBody.mobile_number || rawBody.whatsapp || "";
    const email = rawBody.email || null;
    const address = rawBody.address || "";
    const state = rawBody.state || "";
    const quantity = parseInt(rawBody.quantity || "1", 10) || 1;
    
    // Custom price & discount requested by the user
    const customPrice = parseFloat(rawBody.price || rawBody.unit_price || "0") || null;
    const customDiscount = parseFloat(rawBody.discount || "0") || 0;
    const discountType = rawBody.discount_type || rawBody.discountType || "flat";

    let productId = rawBody.product_id || rawBody.productId || null;
    let productName = rawBody.product_name || rawBody.productName || "Unknown Product";

    if (!phone || !address) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: phone and address are mandatory." },
        { 
          status: 400,
          headers: { "Access-Control-Allow-Origin": "*" }
        }
      );
    }

    // 1. Resolve product details if productId is provided
    let finalPrice = customPrice || 0;
    if (productId && !customPrice) {
      const { data: product } = await supabaseAdmin
        .from("products")
        .select("name, sale_price")
        .eq("id", productId)
        .single();
      
      if (product) {
        productName = product.name;
        finalPrice = Number(product.sale_price) || 0;
      }
    }

    const subtotal = quantity * finalPrice;
    const finalDiscount = discountType === 'percent' 
      ? (subtotal * (customDiscount / 100)) 
      : customDiscount;

    const totalAmount = Math.max(0, subtotal - finalDiscount);

    // 2. Resolve Customer
    let customerId = "";
    const { data: existingCustomer } = await supabaseAdmin
      .from("customers")
      .select("id")
      .eq("phone", phone)
      .limit(1)
      .maybeSingle();

    if (existingCustomer) {
      customerId = existingCustomer.id;
    } else {
      const { data: newCustomer, error: custErr } = await supabaseAdmin
        .from("customers")
        .insert({
          first_name: firstName || "WordPress",
          last_name: lastName || "Lead",
          email,
          phone,
          address,
          state,
        })
        .select("id")
        .single();

      if (custErr) throw custErr;
      customerId = newCustomer.id;
    }

    // 3. Auto-route to Hub Partner matching state
    let assignedHubId = null;
    if (state) {
      const { data: partners } = await supabaseAdmin
        .from("logistics_partners")
        .select("id, region, covered_locations, status")
        .eq("status", "ACTIVE");

      if (partners && partners.length > 0) {
        const matchingPartners = partners.filter(p => {
          if (!p.covered_locations || !Array.isArray(p.covered_locations)) return false;
          return p.covered_locations.some((loc: string) => isStateMatching(loc, state));
        });

        if (matchingPartners.length > 0) {
          const randomIndex = Math.floor(Math.random() * matchingPartners.length);
          assignedHubId = matchingPartners[randomIndex].id;
        }
      }
    }

    // 4. Create Order
    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_id: customerId,
        status: "NEW",
        total_amount: totalAmount,
        discount: finalDiscount,
        shipping_address: `${address}${state ? ", " + state : ""}`,
        assigned_hub_id: assignedHubId,
        assigned_partner_id: assignedHubId
      })
      .select("id")
      .single();

    if (orderErr) throw orderErr;

    // 5. Insert Order Item
    await supabaseAdmin
      .from("order_items")
      .insert({
        order_id: order.id,
        product_name: productName,
        quantity,
        price: finalPrice
      });

    return NextResponse.json(
      { success: true, orderId: order.id, totalAmount },
      { 
        status: 200,
        headers: { "Access-Control-Allow-Origin": "*" }
      }
    );
  } catch (err: any) {
    console.error("Webhook Order creation failed:", err.message);
    return NextResponse.json(
      { success: false, error: err.message },
      { 
        status: 500,
        headers: { "Access-Control-Allow-Origin": "*" }
      }
    );
  }
}

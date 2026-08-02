import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { z } from "zod";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

const abandonedCartSchema = z.object({
  cartSessionId: z.string().uuid(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  state: z.string().optional(),
  quantity: z.number().optional(),
  productId: z.string().optional(),
  customPrice: z.number().optional().nullable(),
  totalAmount: z.number().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = abandonedCartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data", details: parsed.error }, { status: 400, headers: corsHeaders });
    }

    const data = parsed.data;

    // Check if the cart exists
    const { data: existingCart } = await supabaseAdmin
      .from("abandoned_carts")
      .select("id")
      .eq("cart_session_id", data.cartSessionId)
      .single();

    if (existingCart) {
      // Update existing cart
      const { error } = await supabaseAdmin
        .from("abandoned_carts")
        .update({
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          whatsapp: data.whatsapp,
          email: data.email,
          address: data.address,
          state: data.state,
          quantity: data.quantity,
          product_id: data.productId || null,
          custom_price: data.customPrice,
          total_amount: data.totalAmount,
          last_active_at: new Date().toISOString(),
        })
        .eq("cart_session_id", data.cartSessionId);

      if (error) {
        console.error("Failed to update abandoned cart:", error);
        return NextResponse.json({ error: "Failed to update abandoned cart" }, { status: 500, headers: corsHeaders });
      }
    } else {
      // Insert new cart
      const { error } = await supabaseAdmin
        .from("abandoned_carts")
        .insert([{
          cart_session_id: data.cartSessionId,
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          whatsapp: data.whatsapp,
          email: data.email,
          address: data.address,
          state: data.state,
          quantity: data.quantity,
          product_id: data.productId || null,
          custom_price: data.customPrice,
          total_amount: data.totalAmount,
          last_active_at: new Date().toISOString(),
        }]);

      if (error) {
        console.error("Failed to create abandoned cart:", error);
        return NextResponse.json({ error: "Failed to create abandoned cart" }, { status: 500, headers: corsHeaders });
      }
    }

    return NextResponse.json({ success: true }, { headers: corsHeaders });
  } catch (err) {
    console.error("Error processing abandoned cart:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cartSessionId = searchParams.get('cartSessionId');

    if (!cartSessionId) {
      return NextResponse.json({ error: "Missing cartSessionId" }, { status: 400, headers: corsHeaders });
    }

    const { error } = await supabaseAdmin
      .from("abandoned_carts")
      .delete()
      .eq("cart_session_id", cartSessionId);

    if (error) {
      console.error("Failed to delete abandoned cart:", error);
      return NextResponse.json({ error: "Failed to delete abandoned cart" }, { status: 500, headers: corsHeaders });
    }

    return NextResponse.json({ success: true }, { headers: corsHeaders });

  } catch (err) {
    console.error("Error deleting abandoned cart:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500, headers: corsHeaders });
  }
}

"use server";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { submitLead } from "@/app/(public)/funnel/actions";

export async function recoverAbandonedCart(cartId: string) {
  try {
    // 1. Fetch the abandoned cart
    const { data: cart, error: fetchError } = await supabaseAdmin
      .from("abandoned_carts")
      .select("*")
      .eq("id", cartId)
      .single();

    if (fetchError || !cart) {
      console.error("Failed to fetch abandoned cart:", fetchError);
      return { success: false, error: "Abandoned cart not found." };
    }

    if (cart.recovered) {
      return { success: false, error: "Cart already recovered." };
    }

    // 2. Submit it using existing submitLead logic (which handles customers and order_items securely)
    const result = await submitLead({
      fullName: `${cart.first_name || ""} ${cart.last_name || ""}`.trim() || "Unknown Customer",
      phone: cart.phone && cart.phone.length >= 8 ? cart.phone : "00000000",
      whatsapp: cart.whatsapp || cart.phone || "",
      email: cart.email || undefined,
      address: cart.address && cart.address.length >= 5 ? cart.address : "No Address Provided",
      state: cart.state || "Lagos",
      quantity: cart.quantity || 1,
      productId: cart.product_id || "00000000-0000-0000-0000-000000000000",
      customPrice: cart.custom_price || 0,
      customDiscount: 0, // Not explicitly tracked in abandoned carts currently, could calculate
      totalAmount: cart.total_amount || 0,
    });

    if (!result.success) {
      return { success: false, error: result.error };
    }

    // 3. Mark as recovered
    const { error: updateError } = await supabaseAdmin
      .from("abandoned_carts")
      .update({ recovered: true })
      .eq("id", cartId);

    if (updateError) {
      console.error("Failed to update cart as recovered:", updateError);
    }

    revalidatePath("/call-center/abandoned-carts");
    return { success: true };
  } catch (error) {
    console.error("Error recovering cart:", error);
    return { success: false, error: "Internal server error" };
  }
}

export async function deleteAbandonedCart(cartId: string) {
  try {
    const { error } = await supabaseAdmin
      .from("abandoned_carts")
      .delete()
      .eq("id", cartId);

    if (error) {
      return { success: false, error: "Failed to delete cart" };
    }
    
    revalidatePath("/call-center/abandoned-carts");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Internal server error" };
  }
}

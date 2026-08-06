'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function requestStockTransfer(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Unauthorized" };

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  if (!profile?.logistics_partner_id) return { success: false, error: "No hub assigned to account." };

  const productId = formData.get('productId') as string;
  const quantity = parseInt(formData.get('quantity') as string, 10);
  const notes = (formData.get('notes') as string || '').trim();

  if (!productId || !quantity || quantity <= 0) {
    return { success: false, error: "Valid product and quantity are required." };
  }

  const { error } = await supabase
    .from('stock_transfer_requests')
    .insert({
      hub_id: profile.logistics_partner_id,
      product_id: productId,
      quantity,
      notes: notes || null,
      status: 'PENDING'
    });

  if (error) {
    console.error("Error creating transfer request:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/hub/inventory");
  revalidatePath("/hub");
  return { success: true };
}

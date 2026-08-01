"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function assignDriverToOrder(orderId: string, driverId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("orders")
    .update({ 
      driver_id: driverId,
      status: "ASSIGNED"  // Hub packs & assigns. Driver then moves it to IN_TRANSIT.
    })
    .eq("id", orderId);

  if (error) {
    console.error("Error assigning driver:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/hub/dispatch");
  revalidatePath("/hub/orders");
  return { success: true };
}

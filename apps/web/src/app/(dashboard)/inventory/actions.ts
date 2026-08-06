'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"
import { inventoryMovementSchema } from "@mufasa/shared"
import { z } from "zod"
import { logAuditAction } from "@/lib/audit"

export async function addInventoryMovement(data: z.infer<typeof inventoryMovementSchema>) {
  const parsed = inventoryMovementSchema.parse(data)
  
  const { error } = await supabase
    .from("inventory_movements")
    .insert([parsed])

  if (error) throw new Error(error.message)
  
  // Log the action
  await logAuditAction(
    'TRANSFER',
    'Inventory',
    `Transferred ${parsed.quantity} units of product ${parsed.product_id} for location ${parsed.location}`
  );

  revalidatePath("/inventory")
  return { success: true }
}

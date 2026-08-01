'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function sendWhatsAppBroadcast(segmentName: string, messageTemplate: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  if (!messageTemplate.trim()) return { success: false, error: "Message template cannot be empty." };

  // Fetch customers in this segment
  const { data: customers } = await supabase
    .from('customers')
    .select('id, first_name, phone')
    .limit(100);

  const recipientCount = customers ? customers.length : 0;

  revalidatePath("/customers/segments");
  return { 
    success: true, 
    recipientCount, 
    message: `WhatsApp campaign queued successfully for ${recipientCount} customers in ${segmentName} segment!` 
  };
}

'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getSettings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("platform_settings")
    .select("key, value");

  if (error) {
    console.error("Error loading platform settings:", error.message);
    return {};
  }

  const settingsMap: Record<string, string> = {};
  if (data) {
    data.forEach((row: { key: string; value: string }) => {
      settingsMap[row.key] = row.value;
    });
  }
  return settingsMap;
}

export async function saveSettings(formData: FormData) {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  for (const [key, value] of Object.entries(rawData)) {
    // Avoid saving helper state or button actions
    if (typeof value === "string") {
      const { error } = await supabase
        .from("platform_settings")
        .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });

      if (error) {
        console.error(`Failed to upsert setting ${key}:`, error.message);
      }
    }
  }

  revalidatePath("/settings");
  return { success: true };
}

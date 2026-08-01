'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const fullName = formData.get("full_name") as string;
  const password = formData.get("password") as string;
  const passwordConfirm = formData.get("password_confirm") as string;

  if (password && password !== passwordConfirm) {
    throw new Error("Passwords do not match");
  }

  if (fullName) {
    const { error } = await supabase
      .from("staff_profiles")
      .update({ full_name: fullName })
      .eq("id", user.id);
    if (error) throw new Error("Failed to update profile name");
  }

  if (password && password.length >= 6) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error("Failed to update password");
  }

  revalidatePath("/", "layout");
  return { success: true };
}

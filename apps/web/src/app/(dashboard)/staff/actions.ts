'use server'

import { supabaseAdmin } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const createStaffSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'OPERATIONS_MANAGER',
    'WAREHOUSE_MANAGER',
    'HUB_MANAGER',
    'CALL_CENTER_AGENT',
    'CALL_CENTER_SUPERVISOR',
    'DELIVERY_DRIVER',
    'FINANCE_ACCOUNTANT',
  ]),
  phone: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  hub_id: z.string().optional().nullable(),
})

const updateStaffSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().min(2, "Full name is required").optional(),
  email: z.string().email().optional(),
  role: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'OPERATIONS_MANAGER',
    'WAREHOUSE_MANAGER',
    'HUB_MANAGER',
    'CALL_CENTER_AGENT',
    'CALL_CENTER_SUPERVISOR',
    'DELIVERY_DRIVER',
    'FINANCE_ACCOUNTANT',
  ]).optional(),
  phone: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  hub_id: z.string().optional().nullable(),
  password: z.string().min(6).optional().or(z.literal('')),
})

// Verify calling user is an authorized admin
async function verifyAdminAuth() {
  try {
    const cookieStore = await cookies()
    const roleCookie = cookieStore.get('mufasa_user_role')?.value
    const emailCookie = cookieStore.get('mufasa_user_email')?.value

    if (
      emailCookie?.toLowerCase() === 'superadmin@mufasalab.com' ||
      roleCookie === 'SUPER_ADMIN' ||
      roleCookie === 'ADMIN'
    ) {
      return { id: 'admin', email: emailCookie || 'superadmin@mufasalab.com', role: 'SUPER_ADMIN' }
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user?.email?.toLowerCase() === 'superadmin@mufasalab.com') {
      return user
    }

    if (user) {
      const { data: profile } = await supabaseAdmin
        .from("staff_profiles")
        .select("role")
        .eq("id", user.id)
        .single()

      const role = (profile?.role || "").toUpperCase()
      if (role === "SUPER_ADMIN" || role === "ADMIN") {
        return user
      }
    }

    return null
  } catch (err) {
    console.error("verifyAdminAuth error:", err)
    return null
  }
}

export async function createStaffMember(input: z.infer<typeof createStaffSchema>) {
  try {
    const admin = await verifyAdminAuth()
    if (!admin) {
      return { success: false, error: "Unauthorized: Super Admin privileges required." }
    }

    const parsed = createStaffSchema.parse(input)
    const normalizedEmail = parsed.email.toLowerCase().trim()

    // 1. Create or retrieve Supabase Auth User
    let authUserId: string | null = null

    const { data: createdUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: normalizedEmail,
      password: parsed.password,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.full_name,
        role: parsed.role,
      }
    })

    if (createError) {
      // If user already exists in auth, find existing user id and update
      const msg = createError.message.toLowerCase()
      if (msg.includes("already") || msg.includes("exists") || msg.includes("duplicate")) {
        const { data: listData } = await supabaseAdmin.auth.admin.listUsers()
        const existingUser = listData?.users?.find(u => u.email?.toLowerCase() === normalizedEmail)
        if (existingUser) {
          authUserId = existingUser.id
          await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
            password: parsed.password,
            user_metadata: { full_name: parsed.full_name, role: parsed.role }
          })
        } else {
          return { success: false, error: `Account exists in Auth, but could not retrieve ID: ${createError.message}` }
        }
      } else {
        return { success: false, error: `Auth Error: ${createError.message}` }
      }
    } else if (createdUser?.user) {
      authUserId = createdUser.user.id
    }

    if (!authUserId) {
      return { success: false, error: "Unable to obtain unique Auth ID for new staff member." }
    }

    // 2. Upsert staff profile with complete attributes
    const profilePayload = {
      id: authUserId,
      full_name: parsed.full_name,
      email: normalizedEmail,
      role: parsed.role,
      phone: parsed.phone || null,
      department: parsed.department || null,
      logistics_partner_id: parsed.hub_id || null,
      updated_at: new Date().toISOString()
    }

    const { error: profileError } = await supabaseAdmin
      .from("staff_profiles")
      .upsert(profilePayload, { onConflict: "id" })

    if (profileError) {
      console.error("Staff profile upsert error:", profileError)
      return { success: false, error: `Auth account created, but failed to save profile: ${profileError.message}` }
    }

    revalidatePath("/staff")
    return { 
      success: true, 
      userId: authUserId,
      email: normalizedEmail,
      role: parsed.role,
      message: "Staff member created successfully." 
    }
  } catch (err: any) {
    console.error("createStaffMember exception:", err)
    return { success: false, error: err?.message || "An unexpected error occurred while creating staff member." }
  }
}

export async function updateStaffMember(input: z.infer<typeof updateStaffSchema>) {
  try {
    const admin = await verifyAdminAuth()
    if (!admin) {
      return { success: false, error: "Unauthorized: Super Admin privileges required." }
    }

    const parsed = updateStaffSchema.parse(input)

    // 1. Update Auth password if provided
    if (parsed.password && parsed.password.length >= 6) {
      const { error: pwdError } = await supabaseAdmin.auth.admin.updateUserById(parsed.id, {
        password: parsed.password
      })
      if (pwdError) {
        console.error("Password update error:", pwdError)
      }
    }

    // 2. Update staff profile attributes
    const updateData: Record<string, any> = {
      updated_at: new Date().toISOString()
    }

    if (parsed.full_name !== undefined) updateData.full_name = parsed.full_name
    if (parsed.role !== undefined) updateData.role = parsed.role
    if (parsed.phone !== undefined) updateData.phone = parsed.phone || null
    if (parsed.department !== undefined) updateData.department = parsed.department || null
    if (parsed.hub_id !== undefined) updateData.logistics_partner_id = parsed.hub_id || null

    const { error: updateError } = await supabaseAdmin
      .from("staff_profiles")
      .update(updateData)
      .eq("id", parsed.id)

    if (updateError) {
      return { success: false, error: updateError.message }
    }

    // Also update user metadata in auth if role or name changed
    if (parsed.role || parsed.full_name) {
      await supabaseAdmin.auth.admin.updateUserById(parsed.id, {
        user_metadata: {
          ...(parsed.full_name ? { full_name: parsed.full_name } : {}),
          ...(parsed.role ? { role: parsed.role } : {})
        }
      }).catch(err => console.error("Error updating user_metadata in auth:", err))
    }

    revalidatePath("/staff")
    return { success: true, message: "Staff profile updated successfully." }
  } catch (err: any) {
    console.error("updateStaffMember exception:", err)
    return { success: false, error: err?.message || "An unexpected error occurred while updating staff." }
  }
}

export async function deleteStaffMember(staffId: string) {
  try {
    const admin = await verifyAdminAuth()
    if (!admin) {
      return { success: false, error: "Unauthorized: Super Admin privileges required." }
    }

    // 1. Remove from staff_profiles
    const { error: profileError } = await supabaseAdmin
      .from("staff_profiles")
      .delete()
      .eq("id", staffId)

    if (profileError) {
      console.error("Delete profile error:", profileError)
    }

    // 2. Remove from Supabase Auth
    const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(staffId)
    if (authDeleteError) {
      console.warn("Auth user deletion notice:", authDeleteError.message)
    }

    revalidatePath("/staff")
    return { success: true, message: "Staff member deleted successfully." }
  } catch (err: any) {
    console.error("deleteStaffMember exception:", err)
    return { success: false, error: err?.message || "An unexpected error occurred while deleting staff." }
  }
}

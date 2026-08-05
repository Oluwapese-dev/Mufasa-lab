import { createClient } from "@/lib/supabase/server";

export async function logAuditAction(
  actionType: string,
  entity: string,
  description: string,
  entityId?: string
) {
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) return; // Silent return if no active user session

    // Fetch the user's role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single();

    const role = profile?.role || 'UNKNOWN';
    const email = session.user.email || 'unknown@user.com';

    await supabase.from('audit_logs').insert({
      user_email: email,
      role: role,
      action_type: actionType,
      entity: entity,
      entity_id: entityId,
      description: description
    });
  } catch (error) {
    console.error("Failed to log audit action:", error);
  }
}

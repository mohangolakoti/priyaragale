import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export interface AdminUser {
  id: string;
  email: string;
}

/**
 * Returns the authenticated admin user if logged in AND present in public.admins.
 * Returns null otherwise.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    const email = user.email.toLowerCase().trim();
    const adminClient = getSupabaseAdmin();
    const { data: adminRow, error: adminErr } = await adminClient
      .from("admins")
      .select("email")
      .ilike("email", email)
      .maybeSingle();

    if (adminErr || !adminRow) {
      return null;
    }

    return { id: user.id, email };
  } catch {
    return null;
  }
}

export async function isEmailInAdmins(email: string): Promise<boolean> {
  const normalized = email.toLowerCase().trim();
  const adminClient = getSupabaseAdmin();
  const { data } = await adminClient
    .from("admins")
    .select("email")
    .ilike("email", normalized)
    .maybeSingle();

  return Boolean(data);
}

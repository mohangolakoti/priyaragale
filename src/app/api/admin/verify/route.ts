import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) {
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    return NextResponse.json(
      { ok: false, error: "This account is not authorized as an admin." },
      { status: 403 }
    );
  }
  return NextResponse.json({ ok: true, email: admin.email });
}

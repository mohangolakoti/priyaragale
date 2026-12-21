import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { adminTicketsQuerySchema } from "@/lib/validation";
import type { AdminStats, TicketRow } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const parsed = adminTicketsQuerySchema.safeParse({
      search: url.searchParams.get("search") ?? "",
      tier: url.searchParams.get("tier") ?? "all",
      status: url.searchParams.get("status") ?? "all",
    });

    const filters = parsed.success
      ? parsed.data
      : { search: "", tier: "all" as const, status: "all" as const };

    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Failed to load tickets." },
        { status: 500 }
      );
    }

    const allTickets = (data ?? []) as TicketRow[];
    const paidTickets = allTickets.filter(
      (t) => t.status === "valid" || t.status === "used"
    );

    const stats: AdminStats = {
      totalTickets: paidTickets.length,
      revenue: paidTickets.reduce((sum, t) => sum + t.price, 0),
      checkedIn: paidTickets.filter((t) => t.status === "used").length,
      remaining: paidTickets.filter((t) => t.status === "valid").length,
    };

    const q = filters.search.toLowerCase();
    const filtered = allTickets.filter((t) => {
      if (filters.tier !== "all" && t.tier !== filters.tier) return false;
      if (filters.status !== "all" && t.status !== filters.status) return false;
      if (q) {
        const hay = [
          t.serial ?? "",
          t.name,
          t.email,
          t.contact,
          t.song_request ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return NextResponse.json({
      stats,
      tickets: filtered,
    });
  } catch (err) {
    console.error("GET /api/admin/tickets error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

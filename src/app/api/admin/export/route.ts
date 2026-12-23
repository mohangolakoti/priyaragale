import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { serializeTicketsToCsv } from "@/lib/csv";
import { adminTicketsQuerySchema } from "@/lib/validation";
import type { TicketWithOrder } from "@/types/database";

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
      .select("*, orders(id, buyer_name, buyer_email, status, total_amount, created_at)")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Failed to export tickets." },
        { status: 500 }
      );
    }

    const q = filters.search.toLowerCase();
    // Default export contains paid tickets (valid | used); pending only if explicitly requested
    const tickets = ((data ?? []) as TicketWithOrder[]).filter((t) => {
      if (filters.status === "all") {
        if (t.status === "pending") return false;
      } else if (t.status !== filters.status) {
        return false;
      }
      if (filters.tier !== "all" && t.tier !== filters.tier) return false;
      if (q) {
        const hay = [t.serial ?? "", t.name, t.email, t.contact, t.song_request ?? ""]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const csv = serializeTicketsToCsv(tickets);
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="priya-raagale-tickets-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("GET /api/admin/export error:", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}

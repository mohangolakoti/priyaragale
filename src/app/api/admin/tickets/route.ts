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

    const rawPage = Number(url.searchParams.get("page") ?? "1");
    const rawPageSize = Number(url.searchParams.get("pageSize") ?? "25");
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const pageSize =
      Number.isFinite(rawPageSize) && rawPageSize >= 1 && rawPageSize <= 100
        ? Math.floor(rawPageSize)
        : 25;

    const supabase = getSupabaseAdmin();

    const [{ data, error }, { data: paidOrdersData, error: ordersError }] =
      await Promise.all([
        supabase
          .from("tickets")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("orders")
          .select("total_amount, platform_fee")
          .eq("status", "paid"),
      ]);

    if (error || ordersError) {
      return NextResponse.json(
        { error: "Failed to load tickets." },
        { status: 500 }
      );
    }

    const allTickets = (data ?? []) as TicketRow[];
    const paidTickets = allTickets.filter(
      (t) => t.status === "valid" || t.status === "used"
    );
    const paidOrders = (paidOrdersData ?? []) as Array<{
      total_amount: number;
      platform_fee: number;
    }>;

    const stats: AdminStats = {
      totalTickets: paidTickets.length,
      revenue: paidOrders.reduce((sum, o) => sum + (o.total_amount ?? 0), 0),
      platformFees: paidOrders.reduce((sum, o) => sum + (o.platform_fee ?? 0), 0),
      checkedIn: paidTickets.filter((t) => t.status === "used").length,
      remaining: paidTickets.filter((t) => t.status === "valid").length,
    };

    const q = filters.search.toLowerCase();
    // Default view shows paid tickets (valid | used); pending only if explicitly requested
    const filtered = allTickets.filter((t) => {
      if (filters.status === "all") {
        if (t.status === "pending") return false;
      } else if (t.status !== filters.status) {
        return false;
      }
      if (filters.tier !== "all" && t.tier !== filters.tier) return false;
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

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const pagedTickets = filtered.slice(start, start + pageSize);

    return NextResponse.json({
      stats,
      tickets: pagedTickets,
      pagination: {
        page: safePage,
        pageSize,
        total,
        totalPages,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/tickets error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

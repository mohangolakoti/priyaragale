import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { scanRequestSchema } from "@/lib/validation";
import type { TicketRow } from "@/types/database";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await req.json().catch(() => null);
    const parsed = scanRequestSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { result: "invalid", message: "Ticket code not recognized." },
        { status: 400 }
      );
    }

    const tokenInput = parsed.data.qr_token;
    const supabase = getSupabaseAdmin();

    // Support scanning either a full /ticket/<token> URL, a raw qr_token, or a manual serial (e.g. PR2027-000001)
    let lookupValue = tokenInput;
    if (tokenInput.includes("/ticket/")) {
      const part = tokenInput.split("/ticket/")[1];
      if (part) {
        lookupValue = decodeURIComponent(part.split(/[?#]/)[0]);
      }
    }

    const isSerial = /^PR\d{4}-\d{4,}$/i.test(lookupValue);
    const ticketQuery = supabase.from("tickets").select("*");
    const { data: ticketData } = isSerial
      ? await ticketQuery.ilike("serial", lookupValue).maybeSingle()
      : await ticketQuery.eq("qr_token", lookupValue).maybeSingle();

    if (!ticketData) {
      return NextResponse.json({
        result: "invalid",
        message: "Ticket code not recognized.",
      });
    }

    const ticket = ticketData as TicketRow;

    if (ticket.status === "pending") {
      return NextResponse.json({
        result: "invalid",
        message: "Payment not completed for this ticket.",
        ticket: {
          name: ticket.name,
          tier: ticket.tier,
          serial: ticket.serial,
        },
      });
    }

    if (ticket.status === "used") {
      return NextResponse.json({
        result: "used",
        message: "Ticket already checked in.",
        checkedInAt: ticket.checked_in_at,
        checkedInBy: ticket.checked_in_by,
        ticket: {
          name: ticket.name,
          tier: ticket.tier,
          serial: ticket.serial,
        },
      });
    }

    // Atomic conditional update prevents race conditions from two simultaneous scans
    const now = new Date().toISOString();
    const { data: updated, error: updateErr } = await supabase
      .from("tickets")
      .update({
        status: "used",
        checked_in_at: now,
        checked_in_by: admin.email,
      })
      .eq("id", ticket.id)
      .eq("status", "valid")
      .select("id, name, tier, serial, checked_in_at")
      .maybeSingle();

    if (updateErr) {
      console.error("Scan update failed:", updateErr);
      return NextResponse.json(
        { result: "invalid", message: "Could not update check-in status." },
        { status: 500 }
      );
    }

    if (!updated) {
      // Another scanner beat us by milliseconds — re-read and report Already Used
      const { data: reread } = await supabase
        .from("tickets")
        .select("name, tier, serial, checked_in_at, checked_in_by")
        .eq("id", ticket.id)
        .maybeSingle();

      return NextResponse.json({
        result: "used",
        message: "Ticket already checked in.",
        checkedInAt: reread?.checked_in_at ?? now,
        checkedInBy: reread?.checked_in_by ?? null,
        ticket: {
          name: reread?.name ?? ticket.name,
          tier: reread?.tier ?? ticket.tier,
          serial: reread?.serial ?? ticket.serial,
        },
      });
    }

    return NextResponse.json({
      result: "valid",
      message: "Checked in successfully!",
      checkedInAt: updated.checked_in_at,
      ticket: {
        name: updated.name,
        tier: updated.tier,
        serial: updated.serial,
      },
    });
  } catch (err) {
    console.error("POST /api/admin/scan error:", err);
    return NextResponse.json(
      { result: "invalid", message: "Unexpected server error." },
      { status: 500 }
    );
  }
}

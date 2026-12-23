import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generateQrDataUrl, getTicketQrUrl } from "@/lib/tickets";
import type { OrderRow, TicketRow } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const orderKey = decodeURIComponent(id).trim();

    if (!orderKey) {
      return NextResponse.json({ error: "Missing order ID" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // Lookup by cashfree_order_id or UUID primary key
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        orderKey
      );

    const query = supabase.from("orders").select("*");
    const { data: orderData, error: orderErr } = isUuid
      ? await query.eq("id", orderKey).maybeSingle()
      : await query.eq("cashfree_order_id", orderKey).maybeSingle();

    if (orderErr || !orderData) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = orderData as OrderRow;

    // Only reveal tickets & QR codes once webhook has marked the order PAID
    let tickets: Array<{
      id: string;
      serial: string | null;
      tier: string;
      name: string;
      qr_token: string;
      qrDataUrl: string;
      status: string;
      pdfReady: boolean;
    }> = [];

    if (order.status === "paid") {
      const { data: ticketRows } = await supabase
        .from("tickets")
        .select("id, serial, tier, name, qr_token, status, pdf_path")
        .eq("order_id", order.id)
        .order("created_at", { ascending: true });

      const rows = (ticketRows ?? []) as Array<
        Pick<TicketRow, "id" | "serial" | "tier" | "name" | "qr_token" | "status" | "pdf_path">
      >;

      tickets = await Promise.all(
        rows.map(async (t) => ({
          id: t.id,
          serial: t.serial,
          tier: t.tier,
          name: t.name,
          qr_token: t.qr_token,
          qrDataUrl: await generateQrDataUrl(getTicketQrUrl(t.qr_token)),
          status: t.status,
          pdfReady: Boolean(t.pdf_path),
        }))
      );
    }

    return NextResponse.json({
      orderId: order.cashfree_order_id ?? order.id,
      status: order.status,
      subtotal: order.subtotal,
      discount: order.discount,
      platformFee: order.platform_fee,
      totalAmount: order.total_amount,
      buyerName: order.buyer_name,
      emailSent: Boolean(order.email_sent_at),
      tickets,
    });
  } catch (err) {
    console.error("GET /api/orders/[id]/status error:", err);
    return NextResponse.json(
      { error: "Unable to check order status." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generateQrDataUrl, getTicketQrUrl } from "@/lib/tickets";
import {
  getCashfreeOrderPayments,
  getCashfreeOrderStatus,
} from "@/lib/cashfree";
import { fulfillPaidOrder } from "@/lib/fulfillment";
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

    let order = orderData as OrderRow;
    let fulfillmentAttempted = false;

    // The customer return URL can arrive before the webhook. Verify pending
    // orders against Cashfree directly so a missed/delayed webhook can recover.
    if (order.status === "pending" && order.cashfree_order_id) {
      try {
        const cashfreeOrder = await getCashfreeOrderStatus(
          order.cashfree_order_id
        );

        if (cashfreeOrder.orderStatus === "PAID") {
          if (Math.round(cashfreeOrder.orderAmount) !== order.total_amount) {
            console.error("Cashfree order amount mismatch:", {
              orderId: order.id,
              expected: order.total_amount,
              received: cashfreeOrder.orderAmount,
            });
            return NextResponse.json(
              { error: "Payment amount could not be verified." },
              { status: 409 }
            );
          }

          fulfillmentAttempted = true;
          await fulfillPaidOrder(order.id, null);
        } else if (
          ["EXPIRED", "TERMINATED"].includes(cashfreeOrder.orderStatus)
        ) {
          const { error: failErr } = await supabase
            .from("orders")
            .update({ status: "failed" })
            .eq("id", order.id)
            .eq("status", "pending");

          if (failErr) {
            throw new Error(`Failed to update order status: ${failErr.message}`);
          }
        } else if (cashfreeOrder.orderStatus === "ACTIVE") {
          const payments = await getCashfreeOrderPayments(
            order.cashfree_order_id
          );

          if (payments.allAttemptsFailed && !payments.hasSuccessfulPayment) {
            const { error: failErr } = await supabase
              .from("orders")
              .update({ status: "failed" })
              .eq("id", order.id)
              .eq("status", "pending");

            if (failErr) {
              throw new Error(
                `Failed to update order status: ${failErr.message}`
              );
            }
          }
        }
      } catch (err) {
        // Keep returning the stored state; the client will retry this check.
        console.error("Cashfree payment reconciliation failed:", err);
      }

      const { data: refreshedOrder, error: refreshErr } = await supabase
        .from("orders")
        .select("*")
        .eq("id", order.id)
        .single();

      if (refreshErr || !refreshedOrder) {
        throw new Error(
          `Order refresh failed: ${refreshErr?.message ?? "Not found"}`
        );
      }
      order = refreshedOrder as OrderRow;
    }

    // Retry an incomplete email delivery on subsequent status checks.
    if (
      order.status === "paid" &&
      !order.email_sent_at &&
      !fulfillmentAttempted
    ) {
      try {
        await fulfillPaidOrder(order.id, order.cashfree_payment_id);
      } catch (err) {
        console.error("Paid order fulfillment retry failed:", err);
      }

      const { data: refreshedOrder, error: refreshErr } = await supabase
        .from("orders")
        .select("*")
        .eq("id", order.id)
        .single();

      if (refreshErr || !refreshedOrder) {
        throw new Error(
          `Order refresh failed: ${refreshErr?.message ?? "Not found"}`
        );
      }
      order = refreshedOrder as OrderRow;
    }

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
      const { data: ticketRows, error: ticketErr } = await supabase
        .from("tickets")
        .select("id, serial, tier, name, qr_token, status, pdf_path")
        .eq("order_id", order.id)
        .order("created_at", { ascending: true });

      if (ticketErr) {
        throw new Error(`Ticket lookup failed: ${ticketErr.message}`);
      }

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

import { NextResponse } from "next/server";
import {
  parseCashfreeWebhookPayload,
  verifyCashfreeWebhookSignature,
} from "@/lib/cashfree";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { fulfillPaidOrder } from "@/lib/tickets";
import type { OrderRow } from "@/types/database";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const timestamp = req.headers.get("x-webhook-timestamp");
    const signature = req.headers.get("x-webhook-signature");

    // 1. Verify Cashfree HMAC signature and timestamp
    if (!verifyCashfreeWebhookSignature(rawBody, timestamp, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    let parsedBody: Record<string, unknown>;
    try {
      parsedBody = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const event = parseCashfreeWebhookPayload(parsedBody);

    if (!event.cashfreeOrderId) {
      return NextResponse.json({ received: true, ignored: "No order_id" });
    }

    const supabase = getSupabaseAdmin();
    const { data: orderData, error: orderErr } = await supabase
      .from("orders")
      .select("*")
      .eq("cashfree_order_id", event.cashfreeOrderId)
      .maybeSingle();

    if (orderErr || !orderData) {
      console.warn("Webhook received for unknown order:", event.cashfreeOrderId);
      return NextResponse.json({ received: true, ignored: "Order not found" });
    }

    const order = orderData as OrderRow;

    const isSuccessEvent =
      event.eventType === "PAYMENT_SUCCESS_WEBHOOK" ||
      event.paymentStatus === "SUCCESS";

    const isFailureEvent =
      event.eventType === "PAYMENT_FAILED_WEBHOOK" ||
      event.eventType === "PAYMENT_USER_DROPPED_WEBHOOK" ||
      event.paymentStatus === "FAILED";

    if (isSuccessEvent) {
      // Idempotency: if already paid, return 200 without doing anything
      if (order.status === "paid") {
        return NextResponse.json({ received: true, alreadyPaid: true });
      }

      const paidAmount = event.paymentAmount ?? event.orderAmount;
      if (
        paidAmount !== null &&
        Math.round(paidAmount) !== Math.round(order.total_amount)
      ) {
        console.error("Webhook amount mismatch:", {
          orderId: order.id,
          expected: order.total_amount,
          received: paidAmount,
          orderAmount: event.orderAmount,
          paymentAmount: event.paymentAmount,
        });
        return NextResponse.json(
          { error: "Order amount mismatch" },
          { status: 400 }
        );
      }

      const result = await fulfillPaidOrder(order.id, event.cashfreePaymentId);
      return NextResponse.json({
        received: true,
        status: "paid",
        ...result,
      });
    }

    if (isFailureEvent && order.status === "pending") {
      await supabase
        .from("orders")
        .update({
          status: "failed",
          cashfree_payment_id:
            event.cashfreePaymentId ?? order.cashfree_payment_id,
        })
        .eq("id", order.id)
        .eq("status", "pending");

      return NextResponse.json({ received: true, status: "failed" });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Cashfree webhook processing error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

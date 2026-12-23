import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation";
import { getTierPrice } from "@/lib/config";
import { calculateOrder } from "@/lib/pricing";
import { generateQrToken } from "@/lib/qr";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createCashfreeOrder } from "@/lib/cashfree";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const raw = await req.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your registration details.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { attendees } = parsed.data;
    const buyer = attendees[0];

    // Server-side pricing ONLY — never trust prices or totals from the client
    const ticketsToCompute = attendees.map((a) => ({
      ...a,
      price: getTierPrice(a.tier),
      qr_token: generateQrToken(),
    }));

    const pricing = calculateOrder(attendees.map((a) => a.tier));
    const totalAmount = pricing.total;

    const supabase = getSupabaseAdmin();

    // 1. Create pending order
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        buyer_name: buyer.name,
        buyer_email: buyer.email,
        buyer_phone: buyer.contact,
        subtotal: pricing.subtotal,
        discount: pricing.discount,
        platform_fee: pricing.platformFee,
        total_amount: totalAmount,
        status: "pending",
      })
      .select("id")
      .single();

    if (orderErr || !order) {
      console.error("Order insert failed:", orderErr);
      return NextResponse.json(
        { error: "Unable to create order. Please try again." },
        { status: 500 }
      );
    }

    const orderId = order.id as string;
    const cashfreeOrderId = `PR27_${orderId.replace(/-/g, "").slice(0, 20)}`;

    // 2. Create pending tickets (one per attendee, serial stays null until paid)
    const ticketRows = ticketsToCompute.map((t) => ({
      order_id: orderId,
      serial: null,
      tier: t.tier,
      price: t.price,
      name: t.name,
      age: t.age,
      gender: t.gender,
      contact: t.contact,
      email: t.email,
      song_request: t.song_request || null,
      qr_token: t.qr_token,
      status: "pending",
    }));

    const { error: ticketsErr } = await supabase
      .from("tickets")
      .insert(ticketRows);

    if (ticketsErr) {
      console.error("Ticket insert failed:", ticketsErr);
      await supabase.from("orders").delete().eq("id", orderId);
      return NextResponse.json(
        { error: "Unable to save attendee details. Please try again." },
        { status: 500 }
      );
    }

    // 3. Persist our deterministic cashfree_order_id before calling Cashfree
    const { error: updateOrderIdErr } = await supabase
      .from("orders")
      .update({ cashfree_order_id: cashfreeOrderId })
      .eq("id", orderId);

    if (updateOrderIdErr) {
      console.error("Failed to store cashfree_order_id:", updateOrderIdErr);
      await supabase.from("orders").delete().eq("id", orderId);
      return NextResponse.json(
        { error: "Unable to initialize order reference. Please try again." },
        { status: 500 }
      );
    }

    // 4. Create Cashfree hosted checkout order
    try {
      const cf = await createCashfreeOrder({
        orderId: cashfreeOrderId,
        amount: totalAmount,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone: buyer.contact,
      });

      return NextResponse.json({
        orderId: cashfreeOrderId,
        dbOrderId: orderId,
        totalAmount,
        paymentSessionId: cf.paymentSessionId,
        payment_session_id: cf.paymentSessionId,
        environment: cf.environment,
      });
    } catch (cfErr) {
      console.error("Cashfree create order error:", cfErr);
      await supabase
        .from("orders")
        .update({ status: "failed" })
        .eq("id", orderId);

      const message =
        cfErr instanceof Error
          ? cfErr.message
          : "Payment gateway is currently unavailable.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Unexpected server error. Please try again." },
      { status: 500 }
    );
  }
}

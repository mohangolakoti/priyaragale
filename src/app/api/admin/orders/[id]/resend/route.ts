import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { getSupabaseAdmin, getTicketsBucket } from "@/lib/supabase/admin";
import { generateTicketPdf } from "@/lib/pdf";
import { sendOrderTicketsEmail, type TicketAttachment } from "@/lib/email";
import type { OrderRow, TicketRow } from "@/types/database";

export const runtime = "nodejs";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const orderId = decodeURIComponent(id).trim();

    if (!orderId) {
      return NextResponse.json({ error: "Missing order ID" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const bucket = getTicketsBucket();

    const { data: orderData, error: orderErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (orderErr || !orderData) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = orderData as OrderRow;
    if (order.status !== "paid") {
      return NextResponse.json(
        { error: "Only paid orders can have ticket emails resent." },
        { status: 400 }
      );
    }

    const { data: ticketsData, error: ticketsErr } = await supabase
      .from("tickets")
      .select("*")
      .eq("order_id", order.id)
      .order("created_at", { ascending: true });

    if (ticketsErr || !ticketsData || ticketsData.length === 0) {
      return NextResponse.json(
        { error: "No tickets found for this order." },
        { status: 404 }
      );
    }

    const tickets = ticketsData as TicketRow[];
    const attachments: TicketAttachment[] = [];

    for (const ticket of tickets) {
      let pdfBuffer: Buffer | null = null;

      if (ticket.pdf_path) {
        const { data: file } = await supabase.storage
          .from(bucket)
          .download(ticket.pdf_path);
        if (file) {
          pdfBuffer = Buffer.from(await file.arrayBuffer());
        }
      }

      if (!pdfBuffer) {
        pdfBuffer = await generateTicketPdf(ticket);
        const storagePath =
          ticket.pdf_path || `${order.id}/${ticket.serial ?? ticket.id}.pdf`;

        const { error: uploadErr } = await supabase.storage
          .from(bucket)
          .upload(storagePath, pdfBuffer, {
            contentType: "application/pdf",
            upsert: true,
          });

        if (!uploadErr && !ticket.pdf_path) {
          await supabase
            .from("tickets")
            .update({ pdf_path: storagePath })
            .eq("id", ticket.id);
        }
      }

      attachments.push({ ticket, pdfBuffer });
    }

    const emailRes = await sendOrderTicketsEmail(order, attachments);
    if (!emailRes.sent) {
      return NextResponse.json(
        {
          error: emailRes.skipped
            ? "RESEND_API_KEY is not configured."
            : "Failed to send email.",
        },
        { status: 502 }
      );
    }

    await supabase
      .from("orders")
      .update({ email_sent_at: new Date().toISOString() })
      .eq("id", order.id);

    return NextResponse.json({
      ok: true,
      id: emailRes.id,
      email: order.buyer_email,
    });
  } catch (err) {
    console.error("POST /api/admin/orders/[id]/resend error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to resend ticket email.",
      },
      { status: 500 }
    );
  }
}

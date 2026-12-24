import { getSupabaseAdmin, getTicketsBucket } from "@/lib/supabase/admin";
import { generateTicketPdf } from "@/lib/pdf";
import { sendOrderTicketsEmail, type TicketAttachment } from "@/lib/email";
import type { OrderRow, TicketRow } from "@/types/database";

/**
 * Idempotently finalizes a paid order:
 * 1. Marks order paid & assigns PR2027-XXXXXX serials via atomic SQL RPC.
 * 2. Generates any missing PDFs and uploads them to the private Storage bucket.
 * 3. Emails all PDFs to the buyer once (guarded by orders.email_sent_at).
 */
export async function fulfillPaidOrder(
  orderId: string,
  cashfreePaymentId: string | null
): Promise<{ alreadyProcessed: boolean; ticketCount: number }> {
  const supabase = getSupabaseAdmin();
  const bucket = getTicketsBucket();

  // Atomically mark paid + assign serials + set ticket status='valid'
  const { data: newlyPaid, error: rpcError } = await supabase.rpc(
    "finalize_paid_order",
    {
      p_order_id: orderId,
      p_cashfree_payment_id: cashfreePaymentId,
    }
  );

  if (rpcError) {
    throw new Error(`finalize_paid_order failed: ${rpcError.message}`);
  }

  const { data: orderData, error: orderErr } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (orderErr || !orderData) {
    throw new Error(`Order lookup failed: ${orderErr?.message ?? "Not found"}`);
  }

  const order = orderData as OrderRow;

  const { data: ticketsData, error: ticketsErr } = await supabase
    .from("tickets")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  if (ticketsErr || !ticketsData) {
    throw new Error(`Tickets lookup failed: ${ticketsErr?.message ?? "None"}`);
  }

  const tickets = ticketsData as TicketRow[];
  const attachments: TicketAttachment[] = [];
  const needEmail = !order.email_sent_at;

  for (const ticket of tickets) {
    const filePath = ticket.pdf_path || `${order.id}/${ticket.serial ?? ticket.id}.pdf`;
    let pdfBuffer: Buffer | null = null;

    if (!ticket.pdf_path) {
      pdfBuffer = await generateTicketPdf(ticket);

      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(filePath, pdfBuffer, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadErr) {
        console.error(`Failed to upload PDF for ticket ${ticket.id}:`, uploadErr);
      } else {
        const { error: updatePdfErr } = await supabase
          .from("tickets")
          .update({ pdf_path: filePath })
          .eq("id", ticket.id);
        if (updatePdfErr) {
          throw new Error(
            `Failed to save PDF path for ticket ${ticket.id}: ${updatePdfErr.message}`
          );
        }
      }
    } else if (needEmail) {
      // Download existing PDF if retrying email delivery
      const { data: downloaded } = await supabase.storage
        .from(bucket)
        .download(ticket.pdf_path);
      if (downloaded) {
        pdfBuffer = Buffer.from(await downloaded.arrayBuffer());
      } else {
        pdfBuffer = await generateTicketPdf(ticket);
      }
    }

    if (needEmail && pdfBuffer) {
      attachments.push({ ticket, pdfBuffer });
    }
  }

  if (needEmail && attachments.length === tickets.length && attachments.length > 0) {
    const emailRes = await sendOrderTicketsEmail(order, attachments);
    if (emailRes.sent) {
      const { error: emailUpdateErr } = await supabase
        .from("orders")
        .update({ email_sent_at: new Date().toISOString() })
        .eq("id", order.id);
      if (emailUpdateErr) {
        throw new Error(
          `Ticket email sent but delivery status could not be saved for order ${order.id}: ${emailUpdateErr.message}`
        );
      }
    }
  }

  return {
    alreadyProcessed: !newlyPaid && !needEmail,
    ticketCount: tickets.length,
  };
}

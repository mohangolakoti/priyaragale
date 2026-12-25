import { Resend } from "resend";
import { EVENT_INFO, SOCIAL_LINKS, formatINR, getAppUrl } from "@/lib/constants";
import type { OrderRow, TicketRow } from "@/types/database";

export interface TicketAttachment {
  ticket: TicketRow;
  pdfBuffer: Buffer;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendOrderTicketsEmail(
  order: OrderRow,
  attachments: TicketAttachment[]
): Promise<{ sent: boolean; id?: string; skipped?: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Priya Raagaalee <onboarding@resend.dev>";

  if (!apiKey) {
    console.warn("RESEND_API_KEY not configured — skipping ticket email send.");
    return { sent: false, skipped: true };
  }

  const resend = new Resend(apiKey);
  const appUrl = (process.env.SITE_URL || getAppUrl()).replace(/\/+$/, "");
  const statusUrl = `${appUrl}/payment/status?order_id=${encodeURIComponent(
    order.cashfree_order_id ?? order.id
  )}`;

  const ticketListHtml = attachments
    .map(({ ticket }) => {
      const ticketUrl = `${appUrl}/ticket/${encodeURIComponent(ticket.qr_token)}`;
      return `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #FCEAD1;font-size:14px;color:#0D0407;">
            <strong>${escapeHtml(ticket.name)}</strong><br/>
            <span style="color:#4A0914;font-size:12px;">${escapeHtml(ticket.tier)} • ${escapeHtml(ticket.serial ?? "Pending")}</span>
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #FCEAD1;text-align:right;">
            <a href="${ticketUrl}" style="display:inline-block;padding:6px 14px;background:#8E182A;color:#FCEAD1;text-decoration:none;border-radius:999px;font-size:12px;font-weight:bold;">
              View Pass
            </a>
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
  <div style="margin:0;padding:24px;background:#FCEAD1;font-family:Arial,Helvetica,sans-serif;color:#0D0407;">
    <div style="max-width:600px;margin:0 auto;background:#FFF7EB;border:1px solid #E09E3C;border-radius:16px;overflow:hidden;">
      <div style="background:#4A0914;padding:28px 24px;text-align:center;border-bottom:2px solid #E09E3C;">
        <div style="font-size:28px;color:#E09E3C;font-weight:bold;">${EVENT_INFO.titleTelugu}</div>
        <div style="font-size:14px;color:#FCEAD1;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">${EVENT_INFO.name} — ${EVENT_INFO.subtitle}</div>
      </div>

      <div style="padding:28px 24px;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#4A0914;">Your Tickets Are Confirmed!</h1>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.5;color:#0D0407;">
          Hi ${escapeHtml(order.buyer_name)}, thank you for registering for <strong>${EVENT_INFO.fullTitle}</strong>.
          Your individual PDF event passes are attached to this email.
        </p>

        <div style="background:#FCEAD1;border:1px solid #E09E3C;border-radius:10px;padding:14px 16px;margin-bottom:20px;font-size:14px;color:#0D0407;">
          <strong>Dates:</strong> ${EVENT_INFO.dates}<br/>
          <strong>Location:</strong> ${escapeHtml(EVENT_INFO.location)}<br/>
          <strong>Timing:</strong> ${escapeHtml(EVENT_INFO.timing)}
          <table style="width:100%;border-collapse:collapse;margin-top:12px;padding-top:10px;border-top:1px solid #E09E3C;font-size:13px;">
            <tr>
              <td style="padding:3px 0;color:#0D0407;">Subtotal</td>
              <td style="padding:3px 0;text-align:right;color:#0D0407;">${formatINR(order.subtotal)}</td>
            </tr>
            ${
              order.discount > 0
                ? `<tr>
              <td style="padding:3px 0;color:#16A34A;font-weight:bold;">Pair discount</td>
              <td style="padding:3px 0;text-align:right;color:#16A34A;font-weight:bold;">-${formatINR(order.discount)}</td>
            </tr>`
                : ""
            }
            <tr>
              <td style="padding:3px 0;color:#8E182A;">Platform fee</td>
              <td style="padding:3px 0;text-align:right;color:#8E182A;">${formatINR(order.platform_fee)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0 0;border-top:1px solid #E09E3C;font-weight:bold;color:#4A0914;">Total</td>
              <td style="padding:6px 0 0;border-top:1px solid #E09E3C;text-align:right;font-weight:bold;color:#4A0914;">${formatINR(order.total_amount)}</td>
            </tr>
          </table>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          ${ticketListHtml}
        </table>

        <div style="text-align:center;margin:22px 0;">
          <a href="${statusUrl}" style="display:inline-block;padding:12px 24px;background:#8E182A;color:#FCEAD1;text-decoration:none;border-radius:999px;font-size:14px;font-weight:bold;">
            View Order Status &amp; Download Passes
          </a>
        </div>

        <div style="text-align:center;margin-top:16px;">
          <a href="${escapeHtml(SOCIAL_LINKS.whatsappGroup)}" style="display:inline-block;margin:4px 6px;padding:10px 18px;border:1px solid #8E182A;color:#8E182A;text-decoration:none;border-radius:999px;font-size:13px;font-weight:bold;">Join WhatsApp Group</a>
          <a href="${escapeHtml(SOCIAL_LINKS.instagram)}" style="display:inline-block;margin:4px 6px;padding:10px 18px;border:1px solid #8E182A;color:#8E182A;text-decoration:none;border-radius:999px;font-size:13px;font-weight:bold;">Follow on Instagram</a>
        </div>
      </div>

      <div style="background:#0D0407;padding:16px 24px;text-align:center;color:#FCEAD1;font-size:12px;border-top:1px solid #E09E3C;">
        ${EVENT_INFO.footerLine} • See you at the event!
      </div>
    </div>
  </div>`;

  const result = await resend.emails.send({
    from: fromEmail,
    to: [order.buyer_email],
    subject: `Your Tickets for ${EVENT_INFO.fullTitle}`,
    html,
    attachments: attachments.map(({ ticket, pdfBuffer }) => ({
      filename: `${ticket.serial ?? ticket.id}.pdf`,
      content: pdfBuffer,
    })),
  });

  if (result.error) {
    throw new Error(`Resend email failed: ${result.error.message}`);
  }

  return { sent: true, id: result.data?.id };
}

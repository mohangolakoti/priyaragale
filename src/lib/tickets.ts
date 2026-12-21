import { getAppUrl } from "@/lib/config";
export { generateQrToken, generateQrPngBuffer, generateQrDataUrl } from "@/lib/qr";
export { fulfillPaidOrder } from "@/lib/fulfillment";

/**
 * Returns the full scannable URL encoded in each ticket QR code.
 * Uses SITE_URL if set, otherwise NEXT_PUBLIC_APP_URL.
 */
export function getTicketQrUrl(qrToken: string): string {
  const baseUrl = (process.env.SITE_URL || getAppUrl()).replace(/\/+$/, "");
  return `${baseUrl}/ticket/${encodeURIComponent(qrToken)}`;
}

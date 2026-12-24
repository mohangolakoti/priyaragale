import crypto from "crypto";
import QRCode from "qrcode";

/**
 * Generates a cryptographically strong, URL-safe unique QR token.
 */
export function generateQrToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

/**
 * Renders a crisp QR code as a PNG Buffer for PDF embedding.
 */
export async function generateQrPngBuffer(data: string): Promise<Buffer> {
  return QRCode.toBuffer(data, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
    color: {
      dark: "#0D0407",
      light: "#FFFFFF",
    },
  });
}

/**
 * Renders a QR code as a base64 PNG data URL for web display.
 */
export async function generateQrDataUrl(data: string): Promise<string> {
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
    color: {
      dark: "#0D0407",
      light: "#FFFFFF",
    },
  });
}

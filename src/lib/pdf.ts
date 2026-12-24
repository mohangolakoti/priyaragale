import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { EVENT_INFO } from "@/lib/constants";
import { generateQrPngBuffer, getTicketQrUrl } from "@/lib/tickets";
import type { TicketRow } from "@/types/database";

const MIDNIGHT = rgb(13 / 255, 4 / 255, 7 / 255); // #0D0407
const WINE = rgb(74 / 255, 9 / 255, 20 / 255); // #4A0914
const ROSE = rgb(142 / 255, 24 / 255, 42 / 255); // #8E182A
const AMBER = rgb(224 / 255, 158 / 255, 60 / 255); // #E09E3C
const IVORY = rgb(252 / 255, 234 / 255, 209 / 255); // #FCEAD1
const IVORY_50 = rgb(255 / 255, 247 / 255, 235 / 255); // #FFF7EB

function loadOptionalFont(relativePath: string): Uint8Array | null {
  try {
    const fullPath = path.join(process.cwd(), "public", "fonts", relativePath);
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath);
    }
  } catch {
    // Gracefully fall back to standard PDF fonts
  }
  return null;
}

/**
 * Replaces characters outside WinAnsi when falling back to standard Helvetica/Times
 * so pdf-lib never throws an encoding error for non-Latin input.
 */
function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[–—]/g, "-")
    .replace(/[•·]/g, "|")
    .replace(/₹/g, "Rs. ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
}

export async function generateTicketPdf(ticket: TicketRow): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  pdfDoc.setTitle(`${EVENT_INFO.name} Pass - ${ticket.serial ?? ticket.id}`);
  pdfDoc.setAuthor(EVENT_INFO.name);
  pdfDoc.setSubject("Event Entry Pass");

  // Landscape heirloom ticket card (620 x 290 pt)
  const width = 620;
  const height = 290;
  const page = pdfDoc.addPage([width, height]);

  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const teluguBytes = loadOptionalFont("NotoSerifTelugu-Bold.ttf");
  const teluguFont = teluguBytes ? await pdfDoc.embedFont(teluguBytes) : null;

  // Base ivory background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: IVORY,
  });

  // Left midnight/wine stub panel
  const stubWidth = 195;
  page.drawRectangle({
    x: 0,
    y: 0,
    width: stubWidth,
    height,
    color: MIDNIGHT,
  });

  // Inner wine accent band
  page.drawRectangle({
    x: 0,
    y: height - 90,
    width: stubWidth,
    height: 90,
    color: WINE,
  });

  // Amber outer border
  page.drawRectangle({
    x: 10,
    y: 10,
    width: width - 20,
    height: height - 20,
    borderColor: AMBER,
    borderWidth: 1.5,
  });

  // Dashed tear line between stub and pass details
  for (let y = 20; y < height - 20; y += 10) {
    page.drawLine({
      start: { x: stubWidth, y },
      end: { x: stubWidth, y: y + 5 },
      thickness: 1.2,
      color: AMBER,
    });
  }

  // Left stub branding
  if (teluguFont) {
    page.drawText(EVENT_INFO.titleTelugu, {
      x: 24,
      y: height - 95,
      size: 24,
      font: teluguFont,
      color: AMBER,
    });
  } else {
    page.drawText("PRIYA", {
      x: 24,
      y: height - 78,
      size: 26,
      font: serifBold,
      color: AMBER,
    });
    page.drawText("RAAGALE", {
      x: 24,
      y: height - 106,
      size: 22,
      font: serifBold,
      color: AMBER,
    });
  }

  page.drawText("A Jamming Session", {
    x: 24,
    y: height - 134,
    size: 14,
    font: serifItalic,
    color: IVORY,
  });

  page.drawLine({
    start: { x: 24, y: height - 150 },
    end: { x: stubWidth - 24, y: height - 150 },
    thickness: 0.75,
    color: AMBER,
  });

  page.drawText("SING | CONNECT | FEEL", {
    x: 24,
    y: height - 170,
    size: 8.5,
    font: sansBold,
    color: AMBER,
  });

  page.drawText("Together. Through Music.", {
    x: 24,
    y: 34,
    size: 9.5,
    font: serifItalic,
    color: IVORY,
  });

  // Right pass content
  const rightX = stubWidth + 24;

  // Subtle amber music-note watermark on ivory body
  page.drawCircle({
    x: rightX + 210,
    y: 90,
    size: 6,
    color: AMBER,
    opacity: 0.16,
  });
  page.drawLine({
    start: { x: rightX + 215, y: 90 },
    end: { x: rightX + 215, y: 126 },
    thickness: 2,
    color: AMBER,
    opacity: 0.16,
  });
  page.drawLine({
    start: { x: rightX + 215, y: 126 },
    end: { x: rightX + 228, y: 120 },
    thickness: 2,
    color: AMBER,
    opacity: 0.16,
  });

  page.drawText("YOUR EVENT PASS", {
    x: rightX,
    y: height - 42,
    size: 9,
    font: sansBold,
    color: ROSE,
  });

  // Tier pill badge
  const tierLabel = ticket.tier.toUpperCase();
  const badgeColor =
    ticket.tier === "VIP"
      ? WINE
      : ticket.tier === "Premium"
      ? AMBER
      : IVORY_50;
  const badgeTextColor =
    ticket.tier === "VIP" ? IVORY : MIDNIGHT;

  const badgeWidth = 78;
  page.drawRectangle({
    x: width - 32 - badgeWidth,
    y: height - 50,
    width: badgeWidth,
    height: 20,
    color: badgeColor,
    borderColor: AMBER,
    borderWidth: 1,
  });
  page.drawText(tierLabel, {
    x: width - 32 - badgeWidth + (badgeWidth - sansBold.widthOfTextAtSize(tierLabel, 9)) / 2,
    y: height - 43,
    size: 9,
    font: sansBold,
    color: badgeTextColor,
  });

  // Attendee name
  const safeName = sanitizeWinAnsi(ticket.name) || "Guest";
  page.drawText(safeName.slice(0, 28), {
    x: rightX,
    y: height - 78,
    size: 22,
    font: serifBold,
    color: WINE,
  });

  // Metadata lines (tier and serial only — no prices printed on the ticket)
  const details: Array<[string, string]> = [
    ["SERIAL", ticket.serial ?? "PENDING"],
    ["TIER", ticket.tier],
    ["DATES", sanitizeWinAnsi(EVENT_INFO.dates)],
    ["LOCATION", sanitizeWinAnsi(EVENT_INFO.location)],
    ["TIMING", sanitizeWinAnsi(EVENT_INFO.timing)],
  ];

  let curY = height - 114;
  for (const [label, value] of details) {
    page.drawText(label, {
      x: rightX,
      y: curY,
      size: 7.5,
      font: sansBold,
      color: ROSE,
    });
    page.drawText(value.slice(0, 32), {
      x: rightX + 66,
      y: curY,
      size: 10,
      font: label === "SERIAL" ? sansBold : sans,
      color: label === "SERIAL" ? WINE : MIDNIGHT,
    });
    curY -= 20;
  }

  if (ticket.song_request) {
    const safeSong = sanitizeWinAnsi(ticket.song_request).slice(0, 34);
    if (safeSong) {
      page.drawText("SONG", {
        x: rightX,
        y: curY,
        size: 7.5,
        font: sansBold,
        color: ROSE,
      });
      page.drawText(safeSong, {
        x: rightX + 66,
        y: curY,
        size: 9.5,
        font: serifItalic,
        color: MIDNIGHT,
      });
    }
  }

  // QR Code frame on right side (encodes SITE_URL/ticket/{qr_token})
  const qrBuffer = await generateQrPngBuffer(getTicketQrUrl(ticket.qr_token));
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  const qrSize = 118;
  const qrX = width - 32 - qrSize;
  const qrY = 78;

  page.drawRectangle({
    x: qrX - 6,
    y: qrY - 6,
    width: qrSize + 12,
    height: qrSize + 12,
    color: rgb(1, 1, 1),
    borderColor: AMBER,
    borderWidth: 1,
  });

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  page.drawText("Present QR at entry", {
    x: qrX + 14,
    y: qrY - 22,
    size: 8,
    font: sans,
    color: ROSE,
  });

  // Footer note
  page.drawLine({
    start: { x: rightX, y: 42 },
    end: { x: width - 30, y: 42 },
    thickness: 0.5,
    color: AMBER,
  });

  page.drawText("Valid for single entry check-in | Non-transferable", {
    x: rightX,
    y: 26,
    size: 7.5,
    font: sans,
    color: ROSE,
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

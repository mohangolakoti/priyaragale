import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { EVENT_INFO } from "@/lib/constants";
import { generateQrPngBuffer, getTicketQrUrl } from "@/lib/tickets";
import type { TicketRow } from "@/types/database";

const MAROON = rgb(90 / 255, 15 / 255, 36 / 255); // #5A0F24
const MAROON_DARK = rgb(59 / 255, 10 / 255, 24 / 255); // #3B0A18
const GOLD = rgb(212 / 255, 166 / 255, 74 / 255); // #D4A64A
const GOLD_LIGHT = rgb(240 / 255, 191 / 255, 96 / 255); // #F0BF60
const CREAM = rgb(251 / 255, 243 / 255, 228 / 255); // #FBF3E4
const INK = rgb(38 / 255, 24 / 255, 26 / 255); // #26181A
const MUTED = rgb(84 / 255, 66 / 255, 68 / 255); // #544244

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

  // Base cream background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: CREAM,
  });

  // Left maroon stub panel
  const stubWidth = 195;
  page.drawRectangle({
    x: 0,
    y: 0,
    width: stubWidth,
    height,
    color: MAROON_DARK,
  });

  // Inner maroon accent gradient band
  page.drawRectangle({
    x: 0,
    y: height - 90,
    width: stubWidth,
    height: 90,
    color: MAROON,
  });

  // Gold outer border
  page.drawRectangle({
    x: 10,
    y: 10,
    width: width - 20,
    height: height - 20,
    borderColor: GOLD,
    borderWidth: 1.5,
  });

  // Dashed tear line between stub and pass details
  for (let y = 20; y < height - 20; y += 10) {
    page.drawLine({
      start: { x: stubWidth, y },
      end: { x: stubWidth, y: y + 5 },
      thickness: 1.2,
      color: GOLD,
    });
  }

  // Left stub branding
  if (teluguFont) {
    page.drawText(EVENT_INFO.titleTelugu, {
      x: 24,
      y: height - 95,
      size: 24,
      font: teluguFont,
      color: GOLD_LIGHT,
    });
  } else {
    page.drawText("PRIYA", {
      x: 24,
      y: height - 78,
      size: 26,
      font: serifBold,
      color: GOLD_LIGHT,
    });
    page.drawText("RAAGALE", {
      x: 24,
      y: height - 106,
      size: 22,
      font: serifBold,
      color: GOLD_LIGHT,
    });
  }

  page.drawText("A Jamming Session", {
    x: 24,
    y: height - 134,
    size: 14,
    font: serifItalic,
    color: CREAM,
  });

  page.drawLine({
    start: { x: 24, y: height - 150 },
    end: { x: stubWidth - 24, y: height - 150 },
    thickness: 0.75,
    color: GOLD,
  });

  page.drawText("SING | CONNECT | FEEL", {
    x: 24,
    y: height - 170,
    size: 8.5,
    font: sansBold,
    color: GOLD_LIGHT,
  });

  page.drawText("Together. Through Music.", {
    x: 24,
    y: 34,
    size: 9.5,
    font: serifItalic,
    color: CREAM,
  });

  // Right pass content
  const rightX = stubWidth + 24;

  page.drawText("YOUR EVENT PASS", {
    x: rightX,
    y: height - 42,
    size: 9,
    font: sansBold,
    color: MUTED,
  });

  // Tier pill badge
  const tierLabel = ticket.tier.toUpperCase();
  const badgeColor =
    ticket.tier === "VIP"
      ? MAROON
      : ticket.tier === "Premium"
      ? GOLD
      : CREAM;
  const badgeTextColor =
    ticket.tier === "VIP" ? CREAM : INK;

  const badgeWidth = 78;
  page.drawRectangle({
    x: width - 32 - badgeWidth,
    y: height - 50,
    width: badgeWidth,
    height: 20,
    color: badgeColor,
    borderColor: GOLD,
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
    color: MAROON,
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
      color: MUTED,
    });
    page.drawText(value.slice(0, 32), {
      x: rightX + 66,
      y: curY,
      size: 10,
      font: label === "SERIAL" ? sansBold : sans,
      color: label === "SERIAL" ? MAROON : INK,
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
        color: MUTED,
      });
      page.drawText(safeSong, {
        x: rightX + 66,
        y: curY,
        size: 9.5,
        font: serifItalic,
        color: INK,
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
    borderColor: GOLD,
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
    color: MUTED,
  });

  // Footer note
  page.drawLine({
    start: { x: rightX, y: 42 },
    end: { x: width - 30, y: 42 },
    thickness: 0.5,
    color: GOLD,
  });

  page.drawText("Valid for single entry check-in | Non-transferable", {
    x: rightX,
    y: 26,
    size: 7.5,
    font: sans,
    color: MUTED,
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

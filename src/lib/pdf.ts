import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { EVENT_INFO } from "@/lib/constants";
import { generateQrPngBuffer, getTicketQrUrl } from "@/lib/tickets";
import type { TicketRow } from "@/types/database";

const WINE = rgb(74 / 255, 9 / 255, 20 / 255); // #4A0914
const ROSE = rgb(142 / 255, 24 / 255, 42 / 255); // #8E182A
const AMBER = rgb(224 / 255, 158 / 255, 60 / 255); // #E09E3C
const IVORY = rgb(252 / 255, 234 / 255, 209 / 255); // #FCEAD1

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

function drawCenteredText(
  page: ReturnType<PDFDocument["addPage"]>,
  text: string,
  x: number,
  y: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  size: number,
  color: ReturnType<typeof rgb>
) {
  page.drawText(text, {
    x: x - font.widthOfTextAtSize(text, size) / 2,
    y,
    font,
    size,
    color,
  });
}

export async function generateTicketPdf(ticket: TicketRow): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();

  pdfDoc.setTitle(`${EVENT_INFO.name} Pass - ${ticket.serial ?? ticket.id}`);
  pdfDoc.setAuthor(EVENT_INFO.name);
  pdfDoc.setSubject("Event Entry Pass");

  const width = 720;
  const height = 405;
  const page = pdfDoc.addPage([width, height]);

  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Deep wine background and warm keepsake-ticket panels.
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: WINE,
  });

  const panelY = 16;
  const panelHeight = height - 32;
  const mainWidth = 474;
  const stubX = 490;
  const stubWidth = width - stubX - 16;

  page.drawRectangle({
    x: 16,
    y: panelY,
    width: mainWidth,
    height: panelHeight,
    color: IVORY,
  });
  page.drawRectangle({
    x: stubX,
    y: panelY,
    width: stubWidth,
    height: panelHeight,
    color: WINE,
  });

  // Subtle watercolor-like accents in the light panel.
  page.drawCircle({
    x: 52,
    y: 348,
    size: 43,
    color: ROSE,
    opacity: 0.07,
  });
  page.drawCircle({
    x: 468,
    y: 54,
    size: 45,
    color: ROSE,
    opacity: 0.07,
  });
  page.drawCircle({
    x: 280,
    y: 376,
    size: 30,
    color: AMBER,
    opacity: 0.08,
  });

  // Double frames and perforated tear line.
  page.drawRectangle({
    x: 25,
    y: 25,
    width: 456,
    height: 355,
    borderColor: AMBER,
    borderWidth: 1.2,
  });
  page.drawRectangle({
    x: stubX + 10,
    y: 25,
    width: stubWidth - 20,
    height: 355,
    borderColor: AMBER,
    borderWidth: 1.2,
  });
  page.drawRectangle({
    x: stubX + 15,
    y: 30,
    width: stubWidth - 30,
    height: 345,
    borderColor: AMBER,
    borderWidth: 0.55,
    opacity: 0.75,
  });

  for (let y = panelY + 5; y < height - panelY - 5; y += 11) {
    page.drawLine({
      start: { x: stubX, y },
      end: { x: stubX, y: y + 5 },
      thickness: 1.5,
      color: AMBER,
    });
  }

  // Hero emblem on the left side of the ticket.
  const emblemPath = path.join(
    process.cwd(),
    "public",
    "images",
    "hero-logo-ticket.png"
  );
  const emblem = await pdfDoc.embedPng(fs.readFileSync(emblemPath));
  const emblemSize = 244;
  const emblemX = 34;
  const emblemY = (height - emblemSize) / 2;
  page.drawCircle({
    x: emblemX + emblemSize / 2,
    y: emblemY + emblemSize / 2,
    size: emblemSize / 2 + 4,
    borderColor: AMBER,
    borderWidth: 1.2,
    opacity: 0.8,
  });
  page.drawImage(emblem, {
    x: emblemX,
    y: emblemY,
    width: emblemSize,
    height: emblemSize,
  });

  // Event details on the light panel.
  const detailsX = 305;
  const detailsWidth = 160;
  const drawField = (label: string, value: string, labelY: number) => {
    page.drawText(label, {
      x: detailsX,
      y: labelY,
      size: 10,
      font: sansBold,
      color: ROSE,
    });

    const fontSize = Math.min(
      13,
      detailsWidth / Math.max(sansBold.widthOfTextAtSize(value, 1), 1)
    );
    page.drawText(value, {
      x: detailsX,
      y: labelY - 21,
      size: fontSize,
      font: sansBold,
      color: WINE,
    });

    page.drawLine({
      start: { x: detailsX, y: labelY - 31 },
      end: { x: detailsX + detailsWidth, y: labelY - 31 },
      thickness: 0.6,
      color: AMBER,
      opacity: 0.8,
    });
  };

  page.drawLine({
    start: { x: detailsX, y: 354 },
    end: { x: detailsX + detailsWidth, y: 354 },
    thickness: 0.8,
    color: AMBER,
  });
  page.drawText("NAME:", {
    x: detailsX,
    y: 328,
    size: 10,
    font: sansBold,
    color: ROSE,
  });
  const safeName = sanitizeWinAnsi(ticket.name) || "Guest";
  const nameSize = Math.min(
    15,
    detailsWidth / Math.max(serifBold.widthOfTextAtSize(safeName, 1), 1)
  );
  page.drawText(safeName, {
    x: detailsX,
    y: 305,
    size: nameSize,
    font: serifBold,
    color: WINE,
  });
  page.drawLine({
    start: { x: detailsX, y: 294 },
    end: { x: detailsX + detailsWidth, y: 294 },
    thickness: 0.7,
    color: AMBER,
  });

  drawField("DATE:", sanitizeWinAnsi(EVENT_INFO.dates).toUpperCase(), 266);
  drawField("LOCATION:", sanitizeWinAnsi(EVENT_INFO.location).toUpperCase(), 190);
  drawField("TIMING:", sanitizeWinAnsi(EVENT_INFO.timing).toUpperCase(), 114);

  // QR entry stub.
  const stubCenter = stubX + stubWidth / 2;
  page.drawText("TIER:", {
    x: stubCenter - sansBold.widthOfTextAtSize("TIER:", 10) / 2,
    y: 333,
    size: 10,
    font: sansBold,
    color: AMBER,
  });
  const tierLabel = ticket.tier.toUpperCase();
  drawCenteredText(page, tierLabel, stubCenter, 312, serifBold, 15, IVORY);

  const qrBuffer = await generateQrPngBuffer(getTicketQrUrl(ticket.qr_token));
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  const qrSize = 102;
  const qrX = stubCenter - qrSize / 2;
  const qrY = 169;

  page.drawRectangle({
    x: qrX - 7,
    y: qrY - 7,
    width: qrSize + 14,
    height: qrSize + 14,
    color: rgb(1, 1, 1),
  });
  page.drawRectangle({
    x: qrX - 11,
    y: qrY - 11,
    width: qrSize + 22,
    height: qrSize + 22,
    borderColor: AMBER,
    borderWidth: 1,
  });

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  drawCenteredText(page, "SCAN FOR ENTRY", stubCenter, 144, sansBold, 10, IVORY);
  drawCenteredText(page, "TICKET NO:", stubCenter, 106, sansBold, 9, AMBER);
  const serial = `#${ticket.serial ?? "PENDING"}`;
  const serialSize = Math.min(
    12,
    (stubWidth - 32) / Math.max(sansBold.widthOfTextAtSize(serial, 1), 1)
  );
  drawCenteredText(page, serial, stubCenter, 86, sansBold, serialSize, IVORY);
  drawCenteredText(
    page,
    "NON-TRANSFERABLE - VALID FOR ONE ENTRY",
    stubCenter,
    51,
    sans,
    6.3,
    IVORY
  );

  // Small ornamental corner details keep the card aligned with the reference.
  for (const [x, y, dx, dy] of [
    [34, 34, 1, 1],
    [472, 34, -1, 1],
    [34, 372, 1, -1],
    [472, 372, -1, -1],
  ]) {
    page.drawLine({
      start: { x, y },
      end: { x: x + dx * 18, y },
      thickness: 0.7,
      color: AMBER,
      opacity: 0.8,
    });
    page.drawLine({
      start: { x, y },
      end: { x, y: y + dy * 18 },
      thickness: 0.7,
      color: AMBER,
      opacity: 0.8,
    });
    page.drawCircle({
      x: x + dx * 7,
      y: y + dy * 7,
      size: 2,
      color: AMBER,
      opacity: 0.8,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

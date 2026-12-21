import { NextResponse } from "next/server";
import { getSupabaseAdmin, getTicketsBucket } from "@/lib/supabase/admin";
import { generateTicketPdf } from "@/lib/pdf";
import type { TicketRow } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const qrToken = decodeURIComponent(token).trim();

    if (!qrToken) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .eq("qr_token", qrToken)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const ticket = data as TicketRow;

    if (ticket.status === "pending") {
      return NextResponse.json(
        { error: "Payment is still pending for this ticket." },
        { status: 403 }
      );
    }

    const bucket = getTicketsBucket();
    let pdfBuffer: Buffer | null = null;

    if (ticket.pdf_path) {
      const { data: file } = await supabase.storage
        .from(bucket)
        .download(ticket.pdf_path);
      if (file) {
        pdfBuffer = Buffer.from(await file.arrayBuffer());
      }
    }

    // Regenerate on the fly if missing in Storage
    if (!pdfBuffer) {
      pdfBuffer = await generateTicketPdf(ticket);
      const storagePath =
        ticket.pdf_path || `${ticket.order_id}/${ticket.serial ?? ticket.id}.pdf`;

      await supabase.storage.from(bucket).upload(storagePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

      if (!ticket.pdf_path) {
        await supabase
          .from("tickets")
          .update({ pdf_path: storagePath })
          .eq("id", ticket.id);
      }
    }

    const fileName = `${ticket.serial ?? ticket.id}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (err) {
    console.error("GET /api/tickets/[token]/pdf error:", err);
    return NextResponse.json(
      { error: "Could not generate ticket PDF." },
      { status: 500 }
    );
  }
}

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Ticket, Download, CheckCircle2 } from "lucide-react";
import { EVENT_INFO, SOCIAL_LINKS } from "@/lib/constants";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generateQrDataUrl, getTicketQrUrl } from "@/lib/tickets";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import type { TicketRow } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Event Pass — Priya Raagale",
};

export default async function TicketPassPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const qrToken = decodeURIComponent(token).trim();

  if (!qrToken) {
    notFound();
  }

  let ticket: TicketRow | null = null;
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("tickets")
      .select("*")
      .eq("qr_token", qrToken)
      .maybeSingle();
    ticket = (data as TicketRow) ?? null;
  } catch (err) {
    console.error("Ticket lookup failed:", err);
  }

  if (!ticket) {
    notFound();
  }

  const isPaid = ticket.status !== "pending";
  const qrDataUrl = isPaid ? await generateQrDataUrl(getTicketQrUrl(ticket.qr_token)) : null;

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />

      <main className="flex-1 py-section px-5 sm:px-gutter-lg flex flex-col items-center justify-center gap-gutter-xl">
        <div className="w-full max-w-4xl flex flex-col items-center gap-gutter-xl">
          <article className="w-full relative overflow-hidden rounded-xl border-2 border-dashed border-gold bg-surface-container/70 p-6 sm:p-gutter-xl shadow-lg">
            {/* Subtle music-staff watermark */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full text-gold opacity-20"
              viewBox="0 0 800 360"
              preserveAspectRatio="none"
            >
              <g stroke="currentColor" strokeWidth="1.2" fill="none">
                <path d="M-20,100 C180,45 380,155 600,90 C700,60 760,78 820,100" />
                <path d="M-20,116 C180,61 380,171 600,106 C700,76 760,94 820,116" />
                <path d="M-20,132 C180,77 380,187 600,122 C700,92 760,110 820,132" />
                <path d="M-20,148 C180,93 380,203 600,138 C700,108 760,126 820,148" />
                <path d="M-20,164 C180,109 380,219 600,154 C700,124 760,142 820,164" />
              </g>
              <g fill="currentColor">
                <circle cx="110" cy="110" r="6" />
                <rect x="115" y="76" width="2.5" height="34" />
                <circle cx="320" cy="150" r="6" />
                <rect x="325" y="116" width="2.5" height="34" />
                <circle cx="560" cy="126" r="6" />
                <rect x="565" y="92" width="2.5" height="34" />
              </g>
            </svg>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-gutter-xl">
              {/* Left Brand Stub */}
              <div className="md:col-span-5 flex flex-col items-center text-center gap-1 md:border-r md:border-dashed md:border-gold/60 md:pr-gutter-xl py-gutter-md">
                <span className="font-telugu text-display-lg-mobile sm:text-display-lg text-maroon">
                  {EVENT_INFO.titleTelugu}
                </span>
                <span className="font-label text-label-sm text-on-surface uppercase tracking-widest">
                  PRIYA RAAGALE
                </span>
                <span className="font-script text-script-lg-mobile sm:text-script-lg text-on-surface-muted pt-1">
                  {EVENT_INFO.subtitle}
                </span>
              </div>

              {/* Right Ticket Details + QR */}
              <div className="md:col-span-7 flex flex-col sm:flex-row items-center justify-between gap-gutter-xl">
                <div className="flex flex-col gap-gutter-sm text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <h1 className="font-headline text-headline-md text-on-surface">
                      Your Event Pass
                    </h1>
                    <span
                      className={`font-label text-[11px] tracking-[2px] uppercase rounded-full px-3 py-0.5 ${
                        ticket.tier === "VIP"
                          ? "bg-maroon text-cream"
                          : ticket.tier === "Premium"
                          ? "bg-gold/25 border border-gold text-on-secondary"
                          : "bg-cream border border-gold text-on-surface"
                      }`}
                    >
                      {ticket.tier}
                    </span>
                  </div>

                  <p className="font-headline text-headline-lg-mobile sm:text-headline-lg text-maroon">
                    {ticket.name}
                  </p>

                  <div className="flex flex-col gap-1.5 text-on-surface-muted pt-1">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <CalendarDays className="w-4 h-4 text-maroon" aria-hidden="true" />
                      <span className="font-body text-body-lg">{EVENT_INFO.dates}</span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <MapPin className="w-4 h-4 text-maroon" aria-hidden="true" />
                      <span className="font-body text-body-lg">{EVENT_INFO.location}</span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <Ticket className="w-4 h-4 text-maroon" aria-hidden="true" />
                      <span className="font-body text-body-lg font-semibold text-on-surface tabular-nums">
                        {ticket.serial ?? "Payment Pending"}
                      </span>
                    </div>
                  </div>

                  {ticket.status === "used" && (
                    <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-success font-body text-body-md font-semibold pt-1">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Checked In
                    </div>
                  )}
                </div>

                {qrDataUrl ? (
                  <div className="p-3 bg-cream rounded-xl border border-gold shadow-sm shrink-0">
                    <Image
                      src={qrDataUrl}
                      alt={`QR Code for ${ticket.serial ?? ticket.name}`}
                      width={160}
                      height={160}
                      unoptimized
                      className="w-40 h-40"
                    />
                  </div>
                ) : (
                  <div className="w-44 h-44 rounded-xl border border-dashed border-gold bg-cream flex items-center justify-center text-center p-4 text-on-surface-muted text-body-md">
                    QR code unlocks once payment is confirmed
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xl mt-gutter-xl border-t border-outline-variant no-print">
              {isPaid ? (
                <a
                  href={`/api/tickets/${encodeURIComponent(ticket.qr_token)}/pdf`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-maroon text-cream border border-maroon px-gutter-xl py-3 font-label text-label-lg hover:bg-maroon-dark shadow-md transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download Ticket
                </a>
              ) : (
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-full bg-gold text-on-secondary border border-gold-light px-gutter-xl py-3 font-label text-label-lg"
                >
                  Complete Registration
                </Link>
              )}

              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-transparent text-on-surface border border-gold px-gutter-xl py-3 font-label text-label-lg hover:bg-gold/15 transition-colors"
              >
                Join WhatsApp Group
              </a>

              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-transparent text-on-surface border border-gold px-gutter-xl py-3 font-label text-label-lg hover:bg-gold/15 transition-colors"
              >
                Follow on Instagram
              </a>
            </div>
          </article>

          <p className="font-body italic text-body-lg text-on-surface-muted text-center">
            See you at the event! ♥
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

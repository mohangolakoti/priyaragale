"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Clock,
  XCircle,
  Download,
  CalendarDays,
  MapPin,
  Ticket,
  Loader2,
} from "lucide-react";
import { EVENT_INFO, SOCIAL_LINKS, formatINR } from "@/lib/constants";

interface StatusTicket {
  id: string;
  serial: string | null;
  tier: string;
  name: string;
  qr_token: string;
  qrDataUrl: string;
  status: string;
  pdfReady: boolean;
}

interface OrderStatusResponse {
  orderId: string;
  status: "pending" | "paid" | "failed";
  subtotal: number;
  discount: number;
  platformFee: number;
  totalAmount: number;
  buyerName: string;
  emailSent: boolean;
  tickets: StatusTicket[];
}

export function PaymentStatusClient({ orderId }: { orderId: string }) {
  const [data, setData] = useState<OrderStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [polls, setPolls] = useState(0);

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function fetchStatus() {
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}/status`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          if (!cancelled) {
            setError(body.error || "Unable to find this order.");
          }
          return;
        }
        const json = (await res.json()) as OrderStatusResponse;
        if (cancelled) return;

        setData(json);

        // Poll while webhook hasn't finalized yet (up to ~2 minutes)
        const allPdfsReady =
          json.status === "paid" &&
          json.tickets.length > 0 &&
          json.tickets.every((t) => t.pdfReady);

        if (
          (json.status === "pending" || (json.status === "paid" && !allPdfsReady)) &&
          polls < 40
        ) {
          timer = setTimeout(() => {
            setPolls((p) => p + 1);
          }, 3000);
        }
      } catch {
        if (!cancelled) {
          setError("Network error while checking payment status.");
        }
      }
    }

    fetchStatus();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId, polls]);

  if (!orderId) {
    return (
      <div className="max-w-xl mx-auto text-center py-12 flex flex-col items-center gap-4">
        <XCircle className="w-14 h-14 text-error" />
        <h1 className="font-headline text-headline-lg text-on-surface">
          Missing Order ID
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          We couldn&apos;t identify your order. Please return to the registration page.
        </p>
        <Link
          href="/register"
          className="rounded-full bg-gold text-on-secondary border border-gold-light px-8 py-3 font-label text-label-lg"
        >
          Back to Register
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto text-center py-12 flex flex-col items-center gap-4">
        <XCircle className="w-14 h-14 text-error" />
        <h1 className="font-headline text-headline-lg text-on-surface">
          Order Not Found
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">{error}</p>
        <Link
          href="/register"
          className="rounded-full bg-gold text-on-secondary border border-gold-light px-8 py-3 font-label text-label-lg"
        >
          Register Again
        </Link>
      </div>
    );
  }

  if (!data || data.status === "pending") {
    return (
      <div className="max-w-xl mx-auto text-center py-14 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gold/20 border border-gold text-maroon flex items-center justify-center">
          <Clock className="w-8 h-8" />
        </div>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Confirming Your Payment
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted text-pretty">
          We are waiting for payment confirmation from Cashfree. This page updates automatically once our server verifies the payment webhook.
        </p>
        <div className="inline-flex items-center gap-2 text-maroon font-body text-body-md">
          <Loader2 className="w-4 h-4 animate-spin" />
          Checking order <span className="font-semibold tabular-nums">{orderId}</span>
        </div>
        <button
          type="button"
          onClick={() => setPolls((p) => p + 1)}
          className="mt-2 rounded-full border border-gold px-6 py-2 font-label text-label-lg text-on-surface hover:bg-gold/15"
        >
          Refresh Status
        </button>
      </div>
    );
  }

  if (data.status === "failed") {
    return (
      <div className="max-w-xl mx-auto text-center py-14 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-error text-white flex items-center justify-center shadow-md">
          <XCircle className="w-9 h-9" />
        </div>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Payment Failed
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Your payment for order <strong>{data.orderId}</strong> ({formatINR(data.totalAmount)}) was not completed. No tickets were issued.
        </p>
        <Link
          href="/register"
          className="mt-2 rounded-full bg-maroon text-cream px-8 py-3 font-label text-label-lg hover:bg-maroon-dark"
        >
          Try Again
        </Link>
      </div>
    );
  }

  // PAID — render individual ticket cards matching Stitch reference
  return (
    <div className="max-w-4xl mx-auto flex flex-col items-center gap-gutter-xl">
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <div className="w-16 h-16 rounded-full bg-success text-white flex items-center justify-center shadow-md">
          <Check className="w-9 h-9" strokeWidth={2.5} />
        </div>
        <h1 className="font-headline text-headline-lg text-on-surface pt-gutter-xs">
          Payment Successful!
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Your tickets have been generated for {data.buyerName}.{" "}
          {data.emailSent
            ? "All PDF passes have been emailed to you."
            : "You can download your passes below."}
        </p>
      </div>

      {/* Payment Breakdown */}
      <div className="w-full max-w-md rounded-lg border border-gold/70 bg-surface-container p-gutter-md flex flex-col gap-2 font-body text-body-md">
        <div className="flex items-center justify-between text-on-surface">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatINR(data.subtotal)}</span>
        </div>
        {data.discount > 0 && (
          <div className="flex items-center justify-between text-success font-semibold">
            <span>Pair discount</span>
            <span className="tabular-nums">−{formatINR(data.discount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-on-surface-muted">
          <span>Platform fee</span>
          <span className="tabular-nums">{formatINR(data.platformFee)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-outline-variant pt-2 font-bold text-on-surface">
          <span>Total</span>
          <span className="text-maroon tabular-nums">{formatINR(data.totalAmount)}</span>
        </div>
      </div>

      <div className="w-full flex flex-col gap-gutter-xl">
        {data.tickets.map((ticket) => (
          <article
            key={ticket.id}
            className="relative overflow-hidden rounded-xl border-2 border-dashed border-gold bg-surface-container/70 p-6 sm:p-gutter-xl shadow-md"
          >
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-gutter-xl">
              <div className="md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left gap-1 md:border-r md:border-dashed md:border-gold/60 md:pr-gutter-lg">
                <span className="font-telugu text-display-lg-mobile text-maroon">
                  {EVENT_INFO.titleTelugu}
                </span>
                <span className="font-label text-label-sm text-on-surface uppercase tracking-widest">
                  PRIYA RAAGALE
                </span>
                <span className="font-script text-script-lg-mobile text-on-surface-muted">
                  {EVENT_INFO.subtitle}
                </span>
              </div>

              <div className="md:col-span-7 flex flex-col sm:flex-row items-center justify-between gap-gutter-lg">
                <div className="flex flex-col gap-1.5 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <h2 className="font-headline text-title-lg text-on-surface">
                      Your Event Pass
                    </h2>
                    <span className="font-label text-[10px] tracking-[2px] uppercase rounded-full bg-gold/25 border border-gold px-2.5 py-0.5 text-on-secondary">
                      {ticket.tier}
                    </span>
                  </div>
                  <p className="font-headline text-headline-md text-maroon">
                    {ticket.name}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-on-surface-muted text-body-md">
                    <CalendarDays className="w-4 h-4 text-maroon" aria-hidden="true" />
                    {EVENT_INFO.dates}
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-on-surface-muted text-body-md">
                    <MapPin className="w-4 h-4 text-maroon" aria-hidden="true" />
                    {EVENT_INFO.location}
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-on-surface font-semibold text-body-md tabular-nums">
                    <Ticket className="w-4 h-4 text-maroon" aria-hidden="true" />
                    {ticket.serial ?? "Generating..."}
                  </div>
                </div>

                <div className="p-2 bg-cream rounded-lg border border-gold shrink-0">
                  <Image
                    src={ticket.qrDataUrl}
                    alt={`QR Code for ${ticket.serial ?? ticket.name}`}
                    width={112}
                    height={112}
                    unoptimized
                    className="w-28 h-28"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center sm:justify-end gap-3 pt-gutter-lg mt-gutter-lg border-t border-outline-variant">
              <a
                href={`/api/tickets/${encodeURIComponent(ticket.qr_token)}/pdf`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-maroon text-cream border border-maroon px-6 py-2 font-label text-label-lg hover:bg-maroon-dark transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Ticket
              </a>
              <Link
                href={`/ticket/${encodeURIComponent(ticket.qr_token)}`}
                className="inline-flex items-center justify-center rounded-full bg-transparent text-on-surface border border-gold px-6 py-2 font-label text-label-lg hover:bg-gold/15 transition-colors"
              >
                Open Pass
              </Link>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-transparent text-on-surface border border-gold px-6 py-2 font-label text-label-lg hover:bg-gold/15 transition-colors"
              >
                Join WhatsApp Group
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-transparent text-on-surface border border-gold px-6 py-2 font-label text-label-lg hover:bg-gold/15 transition-colors"
              >
                Follow on Instagram
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="font-body italic text-body-lg text-on-surface-muted text-center pt-gutter-sm">
        See you at the event! ♥
      </p>
    </div>
  );
}

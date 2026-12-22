"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Camera,
  QrCode,
  Loader2,
} from "lucide-react";

type ScanStatus = "idle" | "valid" | "used" | "invalid";

interface ScanResult {
  status: ScanStatus;
  message: string;
  checkedInAt?: string | null;
  ticket?: {
    name: string;
    tier: string;
    serial: string | null;
  };
}

function formatCheckInTime(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      day: "numeric",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function QrScanner() {
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const busyRef = useRef(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [result, setResult] = useState<ScanResult>({
    status: "idle",
    message: "Align ticket QR code inside the frame",
  });

  const stopCamera = useCallback(async () => {
    const inst = scannerRef.current;
    scannerRef.current = null;
    if (inst) {
      try {
        await inst.stop();
      } catch {
        // ignore if already stopped
      }
      try {
        inst.clear();
      } catch {
        // ignore
      }
    }
    setCameraActive(false);
  }, []);

  const verifyToken = useCallback(async (rawToken: string) => {
    const token = rawToken.trim();
    if (!token || busyRef.current) return;

    busyRef.current = true;
    setVerifying(true);
    await stopCamera();

    try {
      const res = await fetch("/api/admin/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qr_token: token }),
      });

      const data = (await res.json()) as {
        result?: "valid" | "used" | "invalid";
        message?: string;
        checkedInAt?: string | null;
        ticket?: { name: string; tier: string; serial: string | null };
      };

      setResult({
        status: data.result ?? "invalid",
        message: data.message ?? "Ticket code not recognized.",
        checkedInAt: data.checkedInAt,
        ticket: data.ticket,
      });
    } catch {
      setResult({
        status: "invalid",
        message: "Network error while validating ticket.",
      });
    } finally {
      setVerifying(false);
      busyRef.current = false;
    }
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setResult({
      status: "idle",
      message: "Align ticket QR code inside the frame",
    });

    await stopCamera();

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          verifyToken(decodedText);
        },
        () => {
          // ignore per-frame decode misses
        }
      );

      setCameraActive(true);
    } catch (err) {
      scannerRef.current = null;
      setCameraActive(false);
      setCameraError(
        err instanceof Error
          ? `Camera unavailable: ${err.message}`
          : "Unable to access camera. Check permissions or enter token manually."
      );
    }
  }, [stopCamera, verifyToken]);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualToken.trim()) return;
    verifyToken(manualToken);
    setManualToken("");
  }

  return (
    <main className="flex-1 w-full max-w-lg mx-auto px-4 py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Camera Viewfinder */}
      <section
        aria-label="Camera Viewfinder"
        className="relative w-full aspect-square rounded-xl bg-maroon-dark border-2 border-gold overflow-hidden flex items-center justify-center shadow-md"
      >
        <div id="qr-reader" className="w-full h-full" />

        {/* Corner Reticles */}
        {cameraActive && (
          <div aria-hidden="true" className="absolute inset-8 pointer-events-none">
            <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-gold-light rounded-tl-md" />
            <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-gold-light rounded-tr-md" />
            <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-gold-light rounded-bl-md" />
            <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-gold-light rounded-br-md" />
          </div>
        )}

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-maroon-dark/95 text-gold-pale">
            {verifying ? (
              <>
                <Loader2 className="w-10 h-10 animate-spin text-gold-light" />
                <p className="font-body text-body-md">Validating ticket...</p>
              </>
            ) : cameraError ? (
              <>
                <Camera className="w-10 h-10 text-gold-light" />
                <p className="font-body text-body-md">{cameraError}</p>
              </>
            ) : (
              <>
                <QrCode className="w-12 h-12 text-gold-light/80" />
                <p className="font-body text-body-md">
                  Scan paused. Tap &ldquo;Scan next&rdquo; to continue.
                </p>
              </>
            )}
          </div>
        )}

        {cameraActive && (
          <p className="absolute bottom-3 inset-x-0 text-center font-body text-body-md text-gold-pale drop-shadow pointer-events-none">
            Align ticket QR code inside the frame
          </p>
        )}
      </section>

      {/* Live Scan Result Banner */}
      {result.status === "valid" && (
        <div
          role="status"
          className="w-full rounded-lg bg-success text-white p-gutter-md flex items-center justify-between gap-gutter-md shadow-sm"
        >
          <div className="flex items-center gap-gutter-sm">
            <CheckCircle2 className="w-8 h-8 shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-label text-label-lg uppercase">VALID</span>
              <span className="font-body text-body-md">
                {result.ticket?.name} • {result.ticket?.tier}
              </span>
              {result.ticket?.serial && (
                <span className="font-body text-xs opacity-90 tabular-nums">
                  {result.ticket.serial}
                </span>
              )}
            </div>
          </div>
          <span className="font-label text-[10px] tracking-[1.8px] uppercase rounded-full border border-white/60 px-3 py-1 shrink-0">
            Checked In
          </span>
        </div>
      )}

      {result.status === "used" && (
        <div
          role="status"
          className="w-full rounded-lg bg-warning text-white p-gutter-md flex items-center gap-gutter-sm shadow-sm"
        >
          <AlertTriangle className="w-8 h-8 shrink-0" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-label text-label-lg uppercase">ALREADY USED</span>
            <span className="font-body text-body-md tabular-nums">
              {result.ticket?.name ? `${result.ticket.name} • ` : ""}
              Scanned {formatCheckInTime(result.checkedInAt)}
            </span>
            {result.ticket?.serial && (
              <span className="font-body text-xs opacity-90 tabular-nums">
                {result.ticket.serial}
              </span>
            )}
          </div>
        </div>
      )}

      {result.status === "invalid" && (
        <div
          role="alert"
          className="w-full rounded-lg bg-error text-white p-gutter-md flex items-center gap-gutter-sm shadow-sm"
        >
          <XCircle className="w-8 h-8 shrink-0" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-label text-label-lg uppercase">INVALID</span>
            <span className="font-body text-body-md">{result.message}</span>
          </div>
        </div>
      )}

      {/* Scan Next Button */}
      <button
        type="button"
        onClick={startCamera}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gold text-on-secondary border border-gold-light px-gutter-xl py-3.5 font-label text-label-lg hover:bg-gold-light shadow-md transition-colors"
      >
        <QrCode className="w-5 h-5" aria-hidden="true" />
        Scan next
      </button>

      {/* Manual Token Fallback */}
      <form
        onSubmit={handleManualSubmit}
        className="flex items-center gap-2 pt-2 border-t border-outline-variant"
      >
        <input
          type="text"
          value={manualToken}
          onChange={(e) => setManualToken(e.target.value)}
          placeholder="Enter serial (PR2027-000001) or QR token..."
          aria-label="Manual serial or QR token"
          className="flex-1 rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-md text-on-surface focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
        />
        <button
          type="submit"
          className="rounded-lg bg-maroon text-cream px-4 py-2 font-label text-label-lg hover:bg-maroon-dark"
        >
          Check
        </button>
      </form>
    </main>
  );
}

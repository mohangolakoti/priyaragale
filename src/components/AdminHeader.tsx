"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { QrCode, LayoutDashboard, LogOut } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";

interface AdminHeaderProps {
  active: "dashboard" | "scan";
  subtitle?: string;
}

export function AdminHeader({ active, subtitle = "Admin Portal" }: AdminHeaderProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-maroon-dark border-b border-gold/50 text-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-gutter-lg py-3 flex items-center justify-between gap-4">
        <div className="flex flex-col leading-none">
          <span className="font-telugu text-title-lg text-gold-light">
            {EVENT_INFO.titleTelugu}
          </span>
          <span className="font-label text-[10px] tracking-[2.4px] text-gold-pale/80 uppercase mt-1">
            {subtitle}
          </span>
        </div>

        <nav aria-label="Admin Navigation" className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/"
            className="hidden md:inline font-body text-body-md text-cream hover:text-gold-light transition-colors"
          >
            Event Home
          </Link>

          {active === "dashboard" ? (
            <Link
              href="/admin/scan"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold px-4 py-1.5 text-cream text-body-md font-semibold hover:bg-gold hover:text-on-secondary transition-colors"
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>QR Scanner</span>
            </Link>
          ) : (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold px-4 py-1.5 text-cream text-body-md font-semibold hover:bg-gold hover:text-on-secondary transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1 rounded-full border border-gold/40 px-3 py-1.5 text-gold-pale text-body-md hover:border-gold hover:text-cream transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

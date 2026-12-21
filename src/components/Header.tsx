"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { EVENT_INFO, HOME_COPY } from "@/lib/config";

interface HeaderProps {
  currentPath?: "/" | "/register";
}

export function Header({ currentPath }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-maroon-dark/95 backdrop-blur-sm border-b border-gold/40">
      <div className="max-w-6xl mx-auto px-5 sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-lg">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex flex-col leading-none group"
        >
          <span className="font-telugu text-title-lg text-gold-light tracking-normal">
            {EVENT_INFO.titleTelugu}
          </span>
          <span className="font-label text-[10px] tracking-[2.4px] text-gold-pale/80 uppercase mt-1">
            {HOME_COPY.headerLogoSubtitle}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xl">
          <ul className="flex items-center gap-gutter-xl">
            {HOME_COPY.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="font-body text-body-md text-cream hover:text-gold-light transition-colors duration-state-change ease-state-change"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/register"
            aria-current={currentPath === "/register" ? "page" : undefined}
            className="inline-flex items-center justify-center rounded-full bg-transparent text-cream border border-gold px-gutter-lg py-gutter-xs font-body text-body-md font-semibold transition-colors duration-state-change ease-state-change hover:bg-gold hover:text-on-secondary"
          >
            {HOME_COPY.headerCta}
          </Link>
        </nav>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/register"
            aria-current={currentPath === "/register" ? "page" : undefined}
            className="inline-flex items-center justify-center rounded-full bg-transparent text-cream border border-gold px-4 py-1 font-body text-body-md font-semibold transition-colors hover:bg-gold hover:text-on-secondary"
          >
            {HOME_COPY.headerCta}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-cream border border-gold/60 hover:border-gold hover:text-gold-light transition-colors"
          >
            {menuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile Primary"
          className="md:hidden bg-maroon-dark border-t border-gold/30 px-5 py-4"
        >
          <ul className="flex flex-col gap-3">
            {HOME_COPY.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-1.5 font-body text-body-lg text-cream hover:text-gold-light transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2 border-t border-gold/20">
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="inline-flex w-full items-center justify-center rounded-full bg-gold text-on-secondary border border-gold-light px-6 py-2.5 font-label text-label-lg hover:bg-gold-light transition-colors"
              >
                {HOME_COPY.primaryCta} →
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

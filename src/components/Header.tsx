"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { HERO_CONTENT, LANDING_EVENT, LANDING_NAV } from "@/config/content";
import { PillButton } from "@/components/PillButton";

interface HeaderProps {
  currentPath?: "/" | "/register";
}

export function Header({ currentPath }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = currentPath === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const resolveHref = (href: string) =>
    isHome || !href.startsWith("#") ? href : `/${href}`;

  const solidHeader = !isHome || scrolled || menuOpen;

  return (
    <header
      className={`${
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-50 w-full transition-colors duration-state-change ease-state-change ${
        solidHeader
          ? "bg-wine/85 backdrop-blur-md border-b border-amber/20"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10 lg:px-20 py-4 md:py-5 flex items-center justify-between gap-gutter-md lg:gap-gutter-lg">
        <Link
          href={isHome ? "#hero" : "/"}
          onClick={() => setMenuOpen(false)}
          className="flex flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
        >
          <span className="font-headline text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] text-ivory font-semibold leading-none">
            {LANDING_EVENT.wordmark}
          </span>
          <span className="font-label text-[10px] md:text-label-sm uppercase text-amber tracking-[1.6px] mt-1">
            {LANDING_EVENT.wordmarkSubtitle}
          </span>
        </Link>

        {/* Desktop Nav + CTA */}
        <div className="hidden lg:flex items-center gap-gutter-xl">
          <nav aria-label="Primary navigation" className="flex items-center gap-gutter-lg">
            {LANDING_NAV.map((item) => (
              <Link
                key={item.href}
                href={resolveHref(item.href)}
                className="font-label text-label-lg text-ivory hover:text-amber transition-colors duration-state-change"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <PillButton
            href={resolveHref(HERO_CONTENT.primaryCta.href)}
            variant="primary"
            size="sm"
            className="px-6 py-2.5"
          >
            {HERO_CONTENT.primaryCta.label}
          </PillButton>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-ivory/[0.08] border border-amber/30 text-ivory hover:border-amber transition-colors duration-state-change"
        >
          {menuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="lg:hidden px-5 pb-5 pt-2 bg-wine/95 backdrop-blur-md border-b border-amber/30 flex flex-col gap-gutter-sm"
        >
          {LANDING_NAV.map((item) => (
            <Link
              key={item.href}
              href={resolveHref(item.href)}
              onClick={() => setMenuOpen(false)}
              className="font-label text-label-lg text-ivory hover:text-amber py-1.5 transition-colors"
            >
              {item.label}
            </Link>
          ))}

          <div className="pt-2">
            <PillButton
              href={resolveHref(HERO_CONTENT.primaryCta.href)}
              variant="primary"
              fullWidth
              onClick={() => setMenuOpen(false)}
            >
              {HERO_CONTENT.primaryCta.label}
            </PillButton>
          </div>
        </nav>
      )}
    </header>
  );
}

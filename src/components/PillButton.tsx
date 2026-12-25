import Link from "next/link";
import type { ReactNode } from "react";

type PillButtonVariant = "primary" | "secondary" | "ghost";
type PillButtonSize = "sm" | "md" | "lg";

interface PillButtonProps {
  children: ReactNode;
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  ariaLabel?: string;
  external?: boolean;
}

const VARIANT_STYLES: Record<PillButtonVariant, string> = {
  primary:
    "bg-amber text-midnight border border-amber hover:bg-terracotta hover:border-terracotta hover:text-ivory",
  secondary:
    "bg-transparent text-ivory border border-amber hover:bg-amber hover:text-midnight",
  ghost:
    "bg-ivory/[0.08] text-ivory border border-amber/30 hover:border-amber hover:text-amber backdrop-blur-md",
};

const SIZE_STYLES: Record<PillButtonSize, string> = {
  sm: "px-5 py-2 text-label-sm",
  md: "px-7 py-3 text-label-lg",
  lg: "px-8 py-3.5 text-label-lg",
};

export function PillButton({
  children,
  variant = "primary",
  size = "md",
  href,
  onClick,
  type = "button",
  disabled = false,
  fullWidth = false,
  className = "",
  ariaLabel,
  external = false,
}: PillButtonProps) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-full font-label uppercase tracking-wider",
    "transition-colors duration-state-change ease-state-change",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    VARIANT_STYLES[variant],
    SIZE_STYLES[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className={classes}
        >
          {children}
        </a>
      );
    }

    return (
      <Link href={href} aria-label={ariaLabel} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </button>
  );
}

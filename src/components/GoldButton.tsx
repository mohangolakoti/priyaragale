import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface GoldButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  showArrow?: boolean;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function GoldButton({
  href,
  onClick,
  children,
  showArrow = true,
  className = "",
  type = "button",
  disabled = false,
}: GoldButtonProps) {
  const classes = `inline-flex items-center justify-center gap-gutter-sm rounded-full bg-amber text-midnight border border-amber px-gutter-xl py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-terracotta hover:border-terracotta hover:text-ivory shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {showArrow && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {content}
    </button>
  );
}

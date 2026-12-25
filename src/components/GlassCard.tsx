import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "section";
  interactive?: boolean;
}

export function GlassCard({
  children,
  className = "",
  as = "div",
  interactive = false,
}: GlassCardProps) {
  const Component = as;
  const interactiveClasses = interactive
    ? "transition-colors duration-state-change ease-state-change hover:border-amber/60 hover:bg-ivory/[0.11]"
    : "";

  return (
    <Component
      className={`rounded-xl bg-ivory/[0.08] backdrop-blur-md border border-amber/30 ${interactiveClasses} ${className}`}
    >
      {children}
    </Component>
  );
}

import { Music2 } from "lucide-react";

interface MarqueeBannerProps {
  items: readonly string[];
  className?: string;
}

export function MarqueeBanner({ items, className = "" }: MarqueeBannerProps) {
  const repeated = [...items, ...items];

  return (
    <div
      aria-label="Event highlights"
      className={`marquee-wrapper w-full overflow-hidden border-y border-amber/30 bg-wine/80 py-3 ${className}`}
    >
      <div className="animate-marquee flex w-max items-center gap-gutter-xl">
        {repeated.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            aria-hidden={idx >= items.length ? true : undefined}
            className="flex items-center gap-gutter-xl whitespace-nowrap"
          >
            <span className="font-label text-label-sm uppercase tracking-widest text-ivory">
              {item}
            </span>
            <Music2
              aria-hidden="true"
              className="h-3.5 w-3.5 text-amber shrink-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

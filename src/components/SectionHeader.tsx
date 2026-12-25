interface SectionHeaderProps {
  eyebrow: string;
  heading: string;
  accentWord?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  heading,
  accentWord,
  align = "left",
  tone = "dark",
  as = "h2",
  className = "",
}: SectionHeaderProps) {
  const HeadingTag = as;
  const isCentered = align === "center";
  const isDark = tone === "dark";

  return (
    <div
      className={`flex flex-col gap-gutter-xs ${
        isCentered ? "items-center text-center" : "items-start text-left"
      } ${className}`}
    >
      <div className="flex items-center gap-gutter-sm">
        <span
          aria-hidden="true"
          className="inline-block h-px w-8 bg-amber"
        />
        <span className="font-label text-label-sm uppercase text-amber">
          {eyebrow}
        </span>
        {isCentered && (
          <span
            aria-hidden="true"
            className="inline-block h-px w-8 bg-amber"
          />
        )}
      </div>

      <HeadingTag
        className={`font-headline text-headline-lg-mobile sm:text-headline-lg text-balance ${
          isDark ? "text-ivory" : "text-wine"
        }`}
      >
        {heading}
        {accentWord ? (
          <>
            {" "}
            <span className="text-outline-amber">{accentWord}</span>
          </>
        ) : null}
      </HeadingTag>
    </div>
  );
}

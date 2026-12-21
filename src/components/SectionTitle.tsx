interface SectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionTitle({ children, className = "" }: SectionTitleProps) {
  return (
    <div
      className={`flex items-center justify-center gap-gutter-lg mb-gutter-xl ${className}`}
    >
      <span aria-hidden="true" className="h-px w-12 sm:w-28 bg-gold/70" />
      <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface text-center">
        {children}
      </h2>
      <span aria-hidden="true" className="h-px w-12 sm:w-28 bg-gold/70" />
    </div>
  );
}

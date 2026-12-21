export function EdisonBulbs({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-start gap-gutter-xl opacity-90 ${className}`}
    >
      <svg className="w-10 h-28 text-gold-light" viewBox="0 0 40 112" fill="none">
        <line x1="20" y1="0" x2="20" y2="64" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        <rect x="16" y="64" width="8" height="8" rx="1" fill="currentColor" opacity="0.85" />
        <circle cx="20" cy="84" r="13" fill="currentColor" opacity="0.25" />
        <circle cx="20" cy="84" r="7" fill="currentColor" opacity="0.9" />
      </svg>
      <svg className="w-10 h-20 text-gold-pale" viewBox="0 0 40 80" fill="none">
        <line x1="20" y1="0" x2="20" y2="38" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        <rect x="16" y="38" width="8" height="8" rx="1" fill="currentColor" opacity="0.85" />
        <circle cx="20" cy="58" r="12" fill="currentColor" opacity="0.25" />
        <circle cx="20" cy="58" r="6" fill="currentColor" opacity="0.9" />
      </svg>
      <svg className="w-10 h-32 text-gold-light" viewBox="0 0 40 128" fill="none">
        <line x1="20" y1="0" x2="20" y2="80" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        <rect x="16" y="80" width="8" height="8" rx="1" fill="currentColor" opacity="0.85" />
        <circle cx="20" cy="100" r="14" fill="currentColor" opacity="0.28" />
        <circle cx="20" cy="100" r="7.5" fill="currentColor" opacity="0.95" />
      </svg>
      <svg className="w-10 h-24 text-gold-pale hidden sm:block" viewBox="0 0 40 96" fill="none">
        <line x1="20" y1="0" x2="20" y2="52" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        <rect x="16" y="52" width="8" height="8" rx="1" fill="currentColor" opacity="0.85" />
        <circle cx="20" cy="72" r="12" fill="currentColor" opacity="0.22" />
        <circle cx="20" cy="72" r="6" fill="currentColor" opacity="0.9" />
      </svg>
    </div>
  );
}

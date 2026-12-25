interface MusicStaffDividerProps {
  fillClassName?: string;
  className?: string;
}

export function MusicStaffDivider({
  fillClassName = "text-ivory",
  className = "-mb-section",
}: MusicStaffDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none ${className}`}
    >
      <svg
        className={`w-full h-24 md:h-28 ${fillClassName}`}
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,48 C320,115 640,5 960,64 C1180,104 1320,40 1440,56 L1440,120 L0,120 Z"
          fill="currentColor"
        />
        <g
          className="stroke-amber"
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
          opacity="0.7"
        >
          <path d="M0,36 C320,103 640,-7 960,52 C1180,92 1320,28 1440,44" />
          <path d="M0,42 C320,109 640,-1 960,58 C1180,98 1320,34 1440,50" />
          <path d="M0,48 C320,115 640,5 960,64 C1180,104 1320,40 1440,56" />
          <path d="M0,54 C320,121 640,11 960,70 C1180,110 1320,46 1440,62" />
          <path d="M0,60 C320,127 640,17 960,76 C1180,116 1320,52 1440,68" />
        </g>
        <g className="fill-amber" fill="currentColor" opacity="0.9">
          <circle cx="240" cy="76" r="4" />
          <rect x="243" y="54" width="1.8" height="22" />
          <circle cx="720" cy="30" r="4" />
          <rect x="723" y="8" width="1.8" height="22" />
          <circle cx="1160" cy="78" r="4" />
          <rect x="1163" y="56" width="1.8" height="22" />
        </g>
      </svg>
    </div>
  );
}

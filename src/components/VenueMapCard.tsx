"use client";

import { useState } from "react";
import { CornerUpRight, MapPin } from "lucide-react";

interface VenueMapCardProps {
  venueName: string;
  city: string;
  directionsUrl: string;
  mapEmbedUrl?: string;
}

export function VenueMapCard({
  venueName,
  city,
  directionsUrl,
  mapEmbedUrl,
}: VenueMapCardProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeFailed, setIframeFailed] = useState(false);
  const showIframe = Boolean(mapEmbedUrl) && !iframeFailed;

  return (
    <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[360px] w-full rounded-lg overflow-hidden bg-midnight border border-amber/30 flex flex-col justify-between p-gutter-sm lg:p-gutter-md">
      {/* Stylized Dark Vector Map (always rendered as base & fallback) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        viewBox="0 0 600 420"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="600" height="420" fill="var(--color-midnight)" />
        {/* Urban Blocks using brand wine/rose variables */}
        <rect x="28" y="24" width="118" height="78" rx="6" fill="rgb(var(--color-wine-rgb) / 0.42)" />
        <rect x="166" y="24" width="136" height="78" rx="6" fill="rgb(var(--color-wine-rgb) / 0.32)" />
        <rect x="322" y="24" width="128" height="78" rx="6" fill="rgb(var(--color-wine-rgb) / 0.48)" />
        <rect x="470" y="24" width="102" height="78" rx="6" fill="rgb(var(--color-wine-rgb) / 0.30)" />
        <rect x="28" y="122" width="118" height="106" rx="6" fill="rgb(var(--color-wine-rgb) / 0.32)" />
        <rect x="166" y="122" width="136" height="106" rx="6" fill="rgb(var(--color-rose-rgb) / 0.25)" />
        <rect x="322" y="122" width="128" height="106" rx="6" fill="rgb(var(--color-wine-rgb) / 0.38)" />
        <rect x="470" y="122" width="102" height="106" rx="6" fill="rgb(var(--color-wine-rgb) / 0.45)" />
        <rect x="28" y="248" width="118" height="136" rx="6" fill="rgb(var(--color-wine-rgb) / 0.45)" />
        <rect x="166" y="248" width="136" height="136" rx="6" fill="rgb(var(--color-wine-rgb) / 0.28)" />
        <rect x="322" y="248" width="128" height="136" rx="6" fill="rgb(var(--color-rose-rgb) / 0.22)" />
        <rect x="470" y="248" width="102" height="136" rx="6" fill="rgb(var(--color-wine-rgb) / 0.32)" />
        {/* Thin Crimson Street Lines */}
        <path
          d="M0 112 H600 M0 238 H600 M156 0 V420 M312 0 V420 M460 0 V420"
          stroke="var(--color-rose)"
          strokeOpacity="0.45"
          strokeWidth="3.5"
        />
        {/* Curved Amber Route Line */}
        <path
          d="M0 112 Q240 120 312 175 T600 238"
          stroke="var(--color-amber)"
          strokeOpacity="0.5"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M156 0 Q190 180 312 238 T460 420"
          stroke="var(--color-terracotta)"
          strokeOpacity="0.35"
          strokeWidth="2"
          fill="none"
        />
      </svg>

      {/* Optional Dark-Filtered Google Maps Iframe */}
      {showIframe && (
        <iframe
          title={`Map showing ${venueName}, ${city}`}
          src={mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setIframeLoaded(true)}
          onError={() => setIframeFailed(true)}
          className={`map-dark-filter absolute inset-0 w-full h-full border-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
            iframeLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Top-Left Floating Pill */}
      <div className="relative z-10 flex items-start">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-midnight/85 backdrop-blur-md border border-amber/50 px-3 lg:px-4 py-1 lg:py-1.5 font-label text-label-sm lg:text-label-lg text-ivory">
          <MapPin
            aria-hidden="true"
            className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber shrink-0"
          />
          <span>
            {venueName}, {city}
          </span>
        </span>
      </div>

      {/* Centered Glowing Amber Pin (visible when stylized map is showing) */}
      {(!showIframe || !iframeLoaded) && (
        <div className="relative z-10 self-center flex flex-col items-center">
          <span className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-amber text-midnight flex items-center justify-center pin-glow">
            <MapPin
              aria-hidden="true"
              className="w-5 h-5 lg:w-6 lg:h-6"
              fill="currentColor"
              stroke="var(--color-amber)"
            />
          </span>
        </div>
      )}

      {/* Bottom-Right Get Directions Button */}
      <div className="relative z-10 flex justify-end">
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 lg:gap-2 rounded-full bg-amber text-midnight border border-amber px-4 lg:px-5 py-2 lg:py-2.5 font-label text-label-sm lg:text-label-lg uppercase tracking-wider hover:bg-terracotta hover:border-terracotta hover:text-ivory transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
        >
          <span className="w-5 h-5 rounded-sm rotate-45 bg-midnight/15 flex items-center justify-center shrink-0">
            <CornerUpRight
              aria-hidden="true"
              className="w-3.5 h-3.5 -rotate-45"
            />
          </span>
          <span>Get Directions</span>
        </a>
      </div>
    </div>
  );
}

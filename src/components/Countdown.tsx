"use client";

import { useEffect, useState } from "react";
import { LANDING_EVENT } from "@/config/content";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

const TARGET_MS = new Date(LANDING_EVENT.countdownTargetIso).getTime();

function computeTimeLeft(): TimeLeft {
  const diff = TARGET_MS - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    ended: false,
  };
}

function pad(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0");
}

export function Countdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (timeLeft?.ended) {
    return (
      <div
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-full bg-ivory/[0.08] backdrop-blur-md border border-amber/40 px-6 py-2.5"
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-amber animate-pulse motion-reduce:animate-none"
        />
        <span className="font-label text-label-lg uppercase tracking-wider text-amber">
          {LANDING_EVENT.countdownEndedLabel}
        </span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft ? pad(timeLeft.days) : "--" },
    { label: "Hours", value: timeLeft ? pad(timeLeft.hours) : "--" },
    { label: "Minutes", value: timeLeft ? pad(timeLeft.minutes) : "--" },
    { label: "Seconds", value: timeLeft ? pad(timeLeft.seconds) : "--" },
  ];

  return (
    <div
      aria-label="Event countdown"
      className="w-full max-w-2xl grid grid-cols-2 md:grid-cols-4 gap-gutter-md md:gap-gutter-xl items-center"
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex items-baseline justify-center gap-gutter-xs md:gap-gutter-sm"
        >
          <span className="font-display text-[36px] leading-[40px] md:text-[56px] md:leading-[62px] text-outline-amber tabular-nums font-bold">
            {unit.value}
          </span>
          <span className="font-label text-label-sm uppercase text-ivory">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

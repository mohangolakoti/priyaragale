"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { Music } from "lucide-react";
import type { TeamMember } from "@/config/team";

interface TeamMemberCardsProps {
  members: TeamMember[];
}

export function TeamMemberCards({ members }: TeamMemberCardsProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  function toggleCard(index: number) {
    setActiveIndex((prev) => (prev === index ? null : index));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>, index: number) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleCard(index);
    }
  }

  return (
    <div className="relative z-30 w-full max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 items-stretch gap-gutter-md lg:gap-gutter-lg pt-gutter-lg lg:pt-0 lg:-mt-8">
      {members.map((member, index) => {
        const isActive = activeIndex === index;

        return (
          <article
            key={member.name}
            role="button"
            tabIndex={0}
            aria-expanded={isActive}
            onClick={() => toggleCard(index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            data-active={isActive ? "true" : "false"}
            className={`group relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-ivory-50 border border-amber/60 shadow-wine cursor-pointer transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-wine-lg focus-visible:-translate-y-1 focus-visible:shadow-wine-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0 ${
              isActive ? "-translate-y-1 shadow-wine-lg" : ""
            }`}
          >
            <Image
              src={member.image}
              alt={member.alt}
              fill
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 44vw, 240px"
              className={`object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100 ${
                isActive ? "scale-[1.06]" : "scale-100"
              }`}
            />

            {/* Dark gradient overlay over lower half */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/85 via-midnight/35 to-transparent transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Name and delayed role reveal */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-gutter-sm sm:p-gutter-md flex flex-col gap-0.5 sm:gap-gutter-xs">
              <h3
                className={`font-headline text-label-lg sm:text-title-md text-ivory leading-snug transition-[opacity,transform] duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 motion-reduce:transition-opacity motion-reduce:translate-y-0 ${
                  isActive
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-3"
                }`}
              >
                {member.name}
              </h3>

              <div
                className={`flex items-center gap-1 transition-[opacity,transform] duration-300 delay-75 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 motion-reduce:transition-opacity motion-reduce:translate-y-0 motion-reduce:delay-0 ${
                  isActive
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-3"
                }`}
              >
                <Music
                  aria-hidden="true"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber shrink-0"
                />
                <span className="font-label text-[11px] sm:text-label-sm uppercase text-amber">
                  {member.role}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

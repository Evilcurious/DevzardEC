"use client";

import { useState } from "react";
import { LOGO } from "@/lib/images";

/** The brand name in the hero title style, used in the header and mobile menu. The font draws small letters as capitals. */
export function Wordmark() {
  return <span className="font-display text-[2rem] leading-none">Bewelz</span>;
}

/** Shows the brand name as text if the logo image cannot be loaded. */
export function Logo({ white = false, className = "h-12" }: { white?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={`flex items-center font-display text-2xl font-bold ${white ? "text-white" : ""} ${className}`}>
        Bewelz
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={LOGO}
      alt="Bewelz"
      // The image can fail before React attaches onError, so check once on mount too.
      ref={(el) => {
        if (el?.complete && el.naturalWidth === 0) setFailed(true);
      }}
      onError={() => setFailed(true)}
      className={`w-auto object-contain ${white ? "brightness-0 invert" : ""} ${className}`}
    />
  );
}

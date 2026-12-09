import React from "react";

/**
 * Subtle, featherweight vector mountain horizon anchored at the bottom of the viewport.
 * Pure inline SVG (~1.5 KB) — zero network requests, ideal for low-bandwidth hill towns.
 */
export default function HimalayanBackdrop({ variant = "subtle" }) {
  const opacityClass =
    variant === "hero"
      ? "opacity-[0.07] dark:opacity-[0.16]"
      : "opacity-[0.045] dark:opacity-[0.11]";

  return (
    <div
      className={`pointer-events-none select-none fixed inset-x-0 bottom-0 z-0 overflow-hidden text-[#0b1f4d] dark:text-[#82a7eb] ${opacityClass}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="w-full h-[180px] sm:h-[240px] md:h-[290px] block"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Far Himalayan range */}
        <path
          d="M0,256 L95,198 L190,224 L310,136 L430,210 L545,120 L670,196 L795,108 L920,188 L1045,118 L1165,192 L1295,142 L1440,216 L1440,320 L0,320 Z"
          fill="currentColor"
          fillOpacity="0.35"
        />
        {/* Mid ridge */}
        <path
          d="M0,276 L135,212 L255,248 L385,176 L515,242 L645,168 L765,236 L905,164 L1035,238 L1180,178 L1315,234 L1440,196 L1440,320 L0,320 Z"
          fill="currentColor"
          fillOpacity="0.55"
        />
        {/* Near foothills */}
        <path
          d="M0,294 L180,254 L330,282 L495,238 L660,284 L835,244 L1010,286 L1195,248 L1350,278 L1440,260 L1440,320 L0,320 Z"
          fill="currentColor"
          fillOpacity="0.8"
        />
      </svg>
    </div>
  );
}

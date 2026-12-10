import React from "react";

/**
 * DevBhoomi Himachal edition of the smartBus emblem:
 * Deep Himalayan navy squircle with warm gold inner rim, snow-capped Himalayan
 * peaks crowning behind the transit pin, deodar foothills, and HRTC-accented bus.
 */
export default function SmartBusLogo({ className = "w-10 h-10" }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={`select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="smartBus DevBhoomi Himachal Logo"
    >
      <defs>
        <radialGradient id="sbBg" cx="50%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#1D4082" />
          <stop offset="55%" stopColor="#0C204C" />
          <stop offset="100%" stopColor="#040B1D" />
        </radialGradient>

        <radialGradient id="sbAura" cx="50%" cy="32%" r="44%">
          <stop offset="0%" stopColor="#F0CE6E" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#4A78D8" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#040B1D" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="sbPin" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CFDDF2" />
        </linearGradient>

        <linearGradient id="sbGlass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94B6EB" />
          <stop offset="100%" stopColor="#426EB4" />
        </linearGradient>

        <linearGradient id="sbGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2D275" />
          <stop offset="100%" stopColor="#C19432" />
        </linearGradient>

        <clipPath id="sbSquircleClip">
          <rect x="8" y="8" width="496" height="496" rx="112" />
        </clipPath>
      </defs>

      <g clipPath="url(#sbSquircleClip)">
        {/* Deep Himalayan Navy Canvas */}
        <rect x="8" y="8" width="496" height="496" rx="112" fill="url(#sbBg)" />

        {/* DevBhoomi Golden Sunrise Aura */}
        <circle cx="256" cy="170" r="205" fill="url(#sbAura)" />

        {/* Twin + Central Snow-Capped Himalayan Peaks */}
        <path
          d="M8 368 L98 206 L168 278 L256 74 L344 278 L414 198 L504 360 L504 504 L8 504 Z"
          fill="#1B3D7E"
          fillOpacity="0.72"
        />

        {/* Crisp Snowcaps on Central Crown & Flanking Peaks */}
        <path
          d="M256 74 L224 128 L248 118 L256 128 L266 118 L288 128 Z M98 206 L74 246 L94 238 L114 248 Z M414 198 L390 238 L410 230 L430 240 Z"
          fill="#EBF3FF"
          fillOpacity="0.7"
        />

        {/* Foothills & Deodar Ridge */}
        <path
          d="M8 394 Q130 348 256 378 T504 388 L504 504 L8 504 Z"
          fill="#06122E"
          fillOpacity="0.92"
        />

        {/* Symmetrical Layered Deodar Silhouettes */}
        <g fill="#14583D" fillOpacity="0.82">
          <path d="M68 386 L84 342 L100 386 Z" />
          <path d="M72 366 L84 330 L96 366 Z" />
          <path d="M412 384 L428 340 L444 384 Z" />
          <path d="M416 364 L428 328 L440 364 Z" />
        </g>

        {/* Subtle HRTC Emerald Valley Curve */}
        <path
          d="M8 408 Q256 382 504 408"
          stroke="#157F4B"
          strokeOpacity="0.55"
          strokeWidth="3.5"
          fill="none"
        />
      </g>

      {/* Hairline Warm Gold Inner Border */}
      <rect
        x="18"
        y="18"
        width="476"
        height="476"
        rx="102"
        fill="none"
        stroke="url(#sbGold)"
        strokeOpacity="0.34"
        strokeWidth="2.5"
      />

      {/* Soft Drop Shadow under Pin */}
      <path
        d="M256 132 C194 132 144 182 144 244 C144 314 256 410 256 410 C256 410 368 314 368 244 C368 182 318 132 256 132 Z"
        fill="#020714"
        fillOpacity="0.45"
        transform="translate(0, 8)"
      />

      {/* White-to-Ice Transit Pin */}
      <path
        d="M256 126 C194 126 144 176 144 238 C144 308 256 404 256 404 C256 404 368 308 368 238 C368 176 318 126 256 126 Z"
        fill="url(#sbPin)"
      />

      {/* SmartBus Front Icon inside Pin */}
      <g transform="translate(196, 174)">
        <rect x="0" y="0" width="120" height="118" rx="27" fill="#071636" />
        <rect x="15" y="15" width="90" height="48" rx="12" fill="url(#sbGlass)" />
        <path
          d="M23 19 H97 C101 19 103 22 103 26 V34 C80 40 40 42 17 36 V26 C17 22 19 19 23 19 Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />
        {/* HRTC Emerald Accent Stripe */}
        <rect x="15" y="70" width="90" height="5.5" rx="2.75" fill="#157F4B" />
        {/* Warm Gold Headlights & Grille */}
        <circle cx="31" cy="92" r="10" fill="url(#sbGold)" />
        <rect x="49" y="88.5" width="22" height="7" rx="3.5" fill="url(#sbGold)" />
        <circle cx="89" cy="92" r="10" fill="url(#sbGold)" />
      </g>

      {/* Clean Gold Baseline Dash */}
      <rect x="224" y="446" width="64" height="5.5" rx="2.75" fill="url(#sbGold)" />
    </svg>
  );
}

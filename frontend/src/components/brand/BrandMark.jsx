import React from "react";

/**
 * Mavco's compact brand mark.
 * A custom inline SVG keeps the identity crisp at every size without external image assets.
 */
export default function BrandMark({ size = 42, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950 text-white shadow-lg shadow-emerald-950/20 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 40 40" width={size * 0.68} height={size * 0.68} fill="none">
        <path d="M7 29V11.5L20 5l13 6.5V29L20 35 7 29Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" opacity=".78" />
        <path d="M12 25V15l8-4 8 4v10l-8 4-8-4Z" stroke="#A7F3D0" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 15l8 4 8-4M20 19v10" stroke="#A7F3D0" strokeWidth="2" strokeLinejoin="round" />
        <path d="M16 17.2 20 15l4 2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

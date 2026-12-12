import React from 'react';

/**
 * DiyaLamp — Brass temple lamp with flickering #FFC66B flame & glow.
 */
export default function DiyaLamp({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {/* Flame glow */}
      <circle
        cx="16"
        cy="10"
        r="7"
        fill="rgba(255, 198, 107, 0.32)"
        className="animate-diya"
      />
      {/* Flame */}
      <path
        d="M16 4C18.5 8 19.5 10.5 19 13C18.5 14.8 17.4 15.8 16 15.8C14.6 15.8 13.5 14.8 13 13C12.5 10.5 13.5 8 16 4Z"
        fill="#FFC66B"
        stroke="#B08A4A"
        strokeWidth="0.7"
        className="animate-diya"
      />
      {/* Brass bowl */}
      <path
        d="M6 18H26C25 22.5 21 25 16 25C11 25 7 22.5 6 18Z"
        fill="#B08A4A"
        stroke="#8A6830"
        strokeWidth="0.9"
      />
      {/* Pedestal */}
      <path d="M12 28H20M16 25V28" stroke="#8A6830" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

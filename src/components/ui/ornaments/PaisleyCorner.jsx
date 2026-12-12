import React from 'react';

/**
 * PaisleyCorner — Inline SVG mango/kolam corner motif (< 3 KB).
 */
export default function PaisleyCorner({ position = 'top-left', size = 26 }) {
  const posStyles = {
    'top-left': { top: '10px', left: '10px', transform: 'rotate(0deg)' },
    'top-right': { top: '10px', right: '10px', transform: 'scaleX(-1)' },
    'bottom-left': { bottom: '10px', left: '10px', transform: 'scaleY(-1)' },
    'bottom-right': { bottom: '10px', right: '10px', transform: 'scale(-1, -1)' },
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        opacity: 0.72,
        ...posStyles[position],
      }}
    >
      <path
        d="M3 20C3 9.5 9.5 3 20 3C16 7 13 11 11 16C9 18 6.5 19.5 3 20Z"
        stroke="#B08A4A"
        strokeWidth="1.2"
        fill="rgba(176, 138, 74, 0.14)"
      />
      <circle cx="8.5" cy="8.5" r="1.4" fill="#B08A4A" />
      <circle cx="4" cy="24" r="1" fill="#B08A4A" />
      <circle cx="24" cy="4" r="1" fill="#B08A4A" />
    </svg>
  );
}

import React from 'react';
import PaisleyCorner from './PaisleyCorner';

/**
 * TempleBorder — Gopuram-inspired scalloped frame with corner motifs.
 */
export default function TempleBorder() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: '5px',
        border: '1px solid rgba(176, 138, 74, 0.34)',
        borderRadius: 'calc(var(--radius-lg) - 3px)',
        pointerEvents: 'none',
      }}
    >
      {/* Top gopuram scalloped crest */}
      <svg
        width="120"
        height="14"
        viewBox="0 0 120 14"
        fill="none"
        style={{
          position: 'absolute',
          top: '-7px',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <path
          d="M4 10C18 10 24 4 36 4C44 4 50 9 60 2C70 9 76 4 84 4C96 4 102 10 116 10"
          stroke="#B08A4A"
          strokeWidth="1.2"
          fill="rgba(246, 240, 229, 0.9)"
        />
        <circle cx="60" cy="8" r="2" fill="#B08A4A" />
      </svg>

      <PaisleyCorner position="top-left" />
      <PaisleyCorner position="top-right" />
      <PaisleyCorner position="bottom-left" />
      <PaisleyCorner position="bottom-right" />
    </div>
  );
}

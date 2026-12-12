import React from 'react';

/**
 * MangoLeafTorana — Hanging mango-leaf & marigold garland across top of scenes.
 */
export default function MangoLeafTorana() {
  const leaves = [30, 75, 120, 165, 210, 255, 300, 345];

  return (
    <div
      aria-hidden="true"
      className="animate-torana"
      style={{
        width: 'min(380px, 92%)',
        margin: '0 auto 0.35rem',
        pointerEvents: 'none',
      }}
    >
      <svg viewBox="0 0 375 34" width="100%" height="auto" fill="none">
        {/* Golden thread */}
        <path
          d="M8 6Q187.5 16 367 6"
          stroke="#B08A4A"
          strokeWidth="1.2"
          fill="none"
        />
        {leaves.map((x, idx) => {
          const yOffset = Math.sin(((x / 375) * Math.PI)) * 5;
          return (
            <g key={x} transform={`translate(${x}, ${6 + yOffset})`}>
              {/* Mango leaf */}
              <path
                d="M0 2C4.5 9 4.5 18 0 24C-4.5 18 -4.5 9 0 2Z"
                fill="rgba(100, 115, 90, 0.72)"
                stroke="#64735A"
                strokeWidth="0.8"
              />
              {/* Marigold blossom every second leaf */}
              {idx % 2 === 0 && (
                <circle cx="0" cy="3" r="3.4" fill="#E8A236" stroke="#B08A4A" strokeWidth="0.6" />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

import React from 'react';

/**
 * LotusMedallion — Layered 8-petal lotus for subtle heading/card backdrops.
 */
export default function LotusMedallion({
  size = 160,
  opacity = 0.08,
  rotate = false,
  className = '',
  style = {},
}) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={`${rotate ? 'animate-lotus-spin' : ''} ${className}`.trim()}
      style={{
        opacity,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {petals.map((deg) => (
        <path
          key={deg}
          d="M50 8C57 22 59 35 50 48C41 35 43 22 50 8Z"
          stroke="#B08A4A"
          strokeWidth="1.2"
          fill="rgba(176, 138, 74, 0.22)"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="10" stroke="#B08A4A" strokeWidth="1.2" fill="rgba(100, 43, 53, 0.14)" />
      <circle cx="50" cy="50" r="4" fill="#B08A4A" />
    </svg>
  );
}

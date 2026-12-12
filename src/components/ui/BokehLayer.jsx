import React, { useMemo } from 'react';
import { useLiteMode } from '../core/LiteModeContext';

/**
 * BokehLayer — Soft GPU-accelerated CSS floating-light bokeh behind scenes 2–8.
 */
export default function BokehLayer() {
  const { isLiteMode, isLowPower } = useLiteMode();

  const dots = useMemo(() => {
    const count = isLowPower ? 4 : 8;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: (i * 13 + 7) % 92 + 4,
      top: (i * 19 + 11) % 82 + 8,
      size: 28 + (i % 4) * 16,
      duration: 9 + (i % 4) * 2.5,
      delay: -(i * 1.4),
    }));
  }, [isLowPower]);

  if (isLiteMode) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 2,
        overflow: 'hidden',
      }}
    >
      {dots.map((d) => (
        <span
          key={d.id}
          style={{
            position: 'absolute',
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: `${d.size}px`,
            height: `${d.size}px`,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255, 198, 107, 0.32) 0%, rgba(255, 198, 107, 0) 70%)',
            animation: `bokehDrift ${d.duration}s ease-in-out ${d.delay}s infinite`,
            pointerEvents: 'none',
          }}
        />
      ))}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useLiteMode } from '../../core/LiteModeContext';

/**
 * DesktopTemplePillars — Ornate inline-SVG temple pillars with brass capitals
 * flanking the centered 1100px desktop stage (>=1024px) with subtle 2-layer parallax.
 */
export default function DesktopTemplePillars() {
  const { isLiteMode, isLowPower } = useLiteMode();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (isLiteMode || isLowPower) return;
    const onMove = (e) => {
      if (window.innerWidth < 1024) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 12;
      const ny = (e.clientY / window.innerHeight - 0.5) * 8;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isLiteMode, isLowPower]);

  return (
    <div className="desktop-pillars-stage" aria-hidden="true">
      <Pillar side="left" offset={offset} />
      <Pillar side="right" offset={offset} />
    </div>
  );
}

function Pillar({ side, offset }) {
  const factor = side === 'left' ? 1 : -1;
  return (
    <div
      style={{
        position: 'absolute',
        top: '4rem',
        bottom: '4rem',
        [side]: '12px',
        width: '44px',
        opacity: 0.42,
        transform: `translate3d(${offset.x * 0.4 * factor}px, ${offset.y * 0.4}px, 0)`,
        transition: 'transform 0.4s var(--ease-silk)',
        pointerEvents: 'none',
      }}
    >
      <svg width="44" height="100%" viewBox="0 0 44 400" preserveAspectRatio="none" fill="none">
        {/* Brass capital */}
        <path d="M4 12H40L35 28H9L4 12Z" fill="rgba(176, 138, 74, 0.35)" stroke="#B08A4A" strokeWidth="1.2" />
        {/* Fluted shaft */}
        <rect x="11" y="28" width="22" height="344" stroke="#B08A4A" strokeWidth="1" fill="rgba(200, 173, 131, 0.14)" />
        <line x1="18" y1="28" x2="18" y2="372" stroke="rgba(176, 138, 74, 0.4)" strokeWidth="0.8" />
        <line x1="26" y1="28" x2="26" y2="372" stroke="rgba(176, 138, 74, 0.4)" strokeWidth="0.8" />
        {/* Brass base */}
        <path d="M9 372H35L40 388H4L9 372Z" fill="rgba(176, 138, 74, 0.35)" stroke="#B08A4A" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

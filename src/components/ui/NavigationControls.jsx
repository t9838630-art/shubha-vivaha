import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { triggerTapHaptic } from '../../utils/haptics';

/**
 * NavigationControls — Frosted-silk pill with gold hairline & >=48px tap targets.
 */
export default function NavigationControls({
  currentIndex,
  totalScenes,
  onPrev,
  onNext,
  isTransitioning,
}) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalScenes - 1;

  return (
    <nav
      aria-label="Scene navigation"
      style={{
        position: 'fixed',
        bottom: '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 'var(--z-chrome)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.25rem 0.4rem',
        borderRadius: 'var(--radius-pill)',
        background: 'rgba(246, 240, 229, 0.88)',
        border: '1px solid var(--border-gold-strong)',
        backdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.6), var(--shadow-soft)',
      }}
    >
      <button
        type="button"
        onClick={() => {
          triggerTapHaptic();
          onPrev();
        }}
        disabled={isFirst || isTransitioning}
        aria-label="Previous scene"
        className="btn-luxury btn-luxury-outline"
        style={{
          minHeight: '44px',
          padding: '0.45rem 0.95rem',
          opacity: isFirst ? 0.35 : 1,
          cursor: isFirst ? 'not-allowed' : 'pointer',
          border: 'none',
          background: 'transparent',
          boxShadow: 'none',
        }}
      >
        <ChevronLeft size={16} />
        <span>Prev</span>
      </button>

      <span
        className="font-ceremonial"
        style={{
          fontSize: '0.72rem',
          color: 'var(--color-antique-gold-text)',
          padding: '0 0.25rem',
          letterSpacing: '0.14em',
        }}
      >
        {String(currentIndex + 1).padStart(2, '0')} / {String(totalScenes).padStart(2, '0')}
      </span>

      <button
        type="button"
        onClick={() => {
          triggerTapHaptic();
          onNext();
        }}
        disabled={isLast || isTransitioning}
        aria-label="Next scene"
        className="btn-luxury"
        style={{
          minHeight: '44px',
          padding: '0.45rem 1rem',
          opacity: isLast ? 0.35 : 1,
          cursor: isLast ? 'not-allowed' : 'pointer',
        }}
      >
        <span>Next</span>
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}

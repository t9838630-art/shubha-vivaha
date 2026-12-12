import React, { useEffect, useRef, useState } from 'react';

/**
 * KolamDivider — Dot-and-loop kolam that draws itself when entering view.
 */
export default function KolamDivider({ compact = false }) {
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      queueMicrotask(() => setDrawn(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        width: '100%',
        maxWidth: compact ? '210px' : '290px',
        margin: compact ? '0.6rem auto' : '1rem auto',
      }}
    >
      <span
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--color-antique-gold))',
        }}
      />
      <svg width="46" height="20" viewBox="0 0 46 20" fill="none">
        <path
          d="M5 10C10 3 16 3 23 10C30 17 36 17 41 10C36 3 30 3 23 10C16 17 10 17 5 10Z"
          stroke="#B08A4A"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeDasharray="110"
          strokeDashoffset={drawn ? 0 : 110}
          style={{ transition: 'stroke-dashoffset 1.1s var(--ease-silk)' }}
        />
        <circle cx="12" cy="10" r="1.2" fill="#B08A4A" />
        <circle cx="23" cy="10" r="1.6" fill="#642B35" />
        <circle cx="34" cy="10" r="1.2" fill="#B08A4A" />
      </svg>
      <span
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, var(--color-antique-gold), transparent)',
        }}
      />
    </div>
  );
}

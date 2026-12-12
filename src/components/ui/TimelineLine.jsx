import React from 'react';

/**
 * TimelineLine — Vertical antique-gold connecting line.
 * Centered on desktop (>=768px), left-aligned on mobile (<768px).
 */
export default function TimelineLine({ lineRef }) {
  return (
    <div
      ref={lineRef}
      className="timeline-line"
      aria-hidden="true"
    />
  );
}

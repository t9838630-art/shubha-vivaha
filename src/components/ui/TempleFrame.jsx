import React from 'react';
import TempleBorder from './ornaments/TempleBorder';

/**
 * TempleFrame — Ornate South Indian gopuram-bordered luxury card container.
 */
export default function TempleFrame({ children, className = '', style = {} }) {
  return (
    <div className={`temple-card ${className}`} style={style}>
      <TempleBorder />
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
}

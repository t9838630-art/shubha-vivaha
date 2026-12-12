import React, { useEffect, useRef, useState } from 'react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from '../core/LiteModeContext';
import { triggerTapHaptic } from '../../utils/haptics';
import GoldDivider from '../ui/GoldDivider';
import TempleFrame from '../ui/TempleFrame';
import LotusMedallion from '../ui/ornaments/LotusMedallion';
import MangoLeafTorana from '../ui/ornaments/MangoLeafTorana';

/**
 * Scene 2 — Couple Reveal
 * Two arch portrait frames (side-by-side on tablet/desktop, stacked on mobile),
 * Ken Burns zoom when portraitUrl exists, lotus-medallion initials otherwise,
 * self-drawing kolam heart, and MangoLeafTorana.
 */
export default function Scene2CoupleReveal({ onNext }) {
  const { couple, meta } = weddingData;
  const { isLiteMode } = useLiteMode();

  return (
    <section aria-label="Couple reveal" style={{ width: '100%' }}>
      <TempleFrame>
        <MangoLeafTorana />

        <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)', marginBottom: '0.45rem' }}>
          {meta.subtitle}
        </p>

        {/* Dual Arch Portrait Frames + Self-Drawing Kolam Heart */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.1rem',
            margin: '0.85rem auto 1.25rem',
          }}
        >
          <PortraitArch person={couple.bride} isLiteMode={isLiteMode} />
          <KolamHeart />
          <PortraitArch person={couple.groom} isLiteMode={isLiteMode} />
        </div>

        {/* Centered Couple Names */}
        <h2
          className="font-heading"
          style={{ fontSize: 'var(--text-2xl)', fontWeight: 600 }}
        >
          <span className="gold-text">{couple.bride.firstName}</span>
          <span
            className="font-script"
            style={{
              color: 'var(--color-temple-maroon)',
              fontSize: '1.15em',
              margin: '0 0.45rem',
              fontWeight: 400,
            }}
          >
            &amp;
          </span>
          <span className="gold-text">{couple.groom.firstName}</span>
        </h2>

        <GoldDivider />

        {/* Framed Union Quote */}
        {couple.unionQuote && (
          <blockquote
            className="selectable font-subheadline"
            style={{
              fontSize: 'var(--text-base)',
              color: 'var(--text-secondary)',
              maxWidth: '520px',
              margin: '0.25rem auto 1.4rem',
              padding: '0.85rem 1.25rem',
              borderTop: '1px solid rgba(176, 138, 74, 0.3)',
              borderBottom: '1px solid rgba(176, 138, 74, 0.3)',
              background: 'rgba(200, 173, 131, 0.1)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            “{couple.unionQuote}”
          </blockquote>
        )}

        <button
          type="button"
          onClick={() => {
            triggerTapHaptic();
            onNext();
          }}
          className="btn-luxury"
        >
          Unveil the Auspicious Date
        </button>
      </TempleFrame>
    </section>
  );
}

function PortraitArch({ person, isLiteMode }) {
  const initial = person.firstName?.trim()?.charAt(0)?.toUpperCase() || '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
      <div
        style={{
          position: 'relative',
          width: 'clamp(138px, 34vw, 176px)',
          height: 'clamp(176px, 42vw, 224px)',
          borderRadius: 'var(--radius-arch)',
          border: '2px solid var(--color-antique-gold)',
          padding: '5px',
          background: 'linear-gradient(160deg, rgba(176, 138, 74, 0.28), rgba(100, 43, 53, 0.14))',
          boxShadow: 'var(--shadow-gold)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '170px 170px 8px 8px',
            border: '1px solid rgba(212, 181, 120, 0.55)',
            overflow: 'hidden',
            position: 'relative',
            background:
              'radial-gradient(circle at 50% 35%, rgba(200, 173, 131, 0.32), rgba(100, 43, 53, 0.92))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {person.portraitUrl ? (
            <img
              src={person.portraitUrl}
              alt={person.fullName}
              className={!isLiteMode ? 'animate-ken-burns' : undefined}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <>
              <LotusMedallion
                size={112}
                opacity={0.28}
                style={{ position: 'absolute' }}
              />
              <span
                className="font-heading"
                style={{
                  position: 'relative',
                  fontSize: '2.5rem',
                  color: '#FAF6EE',
                  fontWeight: 600,
                }}
              >
                {initial}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Optional parents / lineage (hidden gracefully when absent) */}
      {(person.title || person.parents || person.lineage) && (
        <div style={{ maxWidth: '185px', textAlign: 'center' }}>
          {person.title && (
            <p className="font-ceremonial text-gold" style={{ fontSize: '0.72rem' }}>
              {person.title}
            </p>
          )}
          {person.parents && (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{person.parents}</p>
          )}
          {person.lineage && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{person.lineage}</p>
          )}
        </div>
      )}
    </div>
  );
}

function KolamHeart() {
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
    <svg
      ref={ref}
      width="34"
      height="32"
      viewBox="0 0 36 34"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M18 30C18 30 4 21.5 4 11.5C4 7 7.5 4 11.5 4C14.3 4 16.8 5.6 18 8C19.2 5.6 21.7 4 24.5 4C28.5 4 32 7 32 11.5C32 21.5 18 30 18 30Z"
        stroke="#B08A4A"
        strokeWidth="1.4"
        fill="rgba(176, 138, 74, 0.14)"
        strokeDasharray="110"
        strokeDashoffset={drawn ? 0 : 110}
        style={{ transition: 'stroke-dashoffset 1.2s var(--ease-silk)' }}
      />
      <circle cx="18" cy="14" r="1.8" fill="#642B35" />
    </svg>
  );
}

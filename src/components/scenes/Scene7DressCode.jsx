import React from 'react';
import { weddingData } from '../../data/weddingData';
import GoldDivider from '../ui/GoldDivider';
import TempleFrame from '../ui/TempleFrame';

/**
 * Scene 7 — Traditional South Indian Dress Code & Silk-Fabric Swatches
 */
export default function Scene7DressCode() {
  const { dressCode } = weddingData;

  return (
    <section aria-label="Dress code" style={{ width: '100%' }}>
      <TempleFrame>
        <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)' }}>
          {dressCode.subheading}
        </p>
        <h2
          className="font-heading gold-text"
          style={{ fontSize: 'var(--text-2xl)', marginTop: '0.35rem' }}
        >
          {dressCode.heading}
        </h2>

        <GoldDivider compact />

        <p
          style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            maxWidth: '540px',
            margin: '0 auto 1.25rem',
          }}
        >
          {dressCode.description}
        </p>

        {/* Two-column Ladies & Gentlemen Cards with Inline-SVG Gold Silhouettes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1rem',
            marginBottom: '1.6rem',
            textAlign: 'left',
          }}
        >
          <AttireCard group={dressCode.ladies} type="ladies" />
          <AttireCard group={dressCode.gentlemen} type="gentlemen" />
        </div>

        {/* Woven Silk-Fabric Palette Swatches */}
        <div>
          <p className="font-ceremonial text-gold" style={{ fontSize: '0.72rem', marginBottom: '0.85rem' }}>
            Celebration Palette
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))',
              gap: '0.75rem',
              maxWidth: '640px',
              margin: '0 auto',
            }}
          >
            {dressCode.palette.map((swatch) => (
              <div
                key={swatch.name}
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(176, 138, 74, 0.45)',
                  background: 'rgba(255, 252, 247, 0.86)',
                  padding: '0.5rem',
                  boxShadow: 'var(--shadow-soft)',
                  transition: 'transform 0.28s var(--ease-silk), box-shadow 0.28s var(--ease-silk)',
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    width: '100%',
                    height: '44px',
                    borderRadius: '6px',
                    backgroundColor: swatch.hex,
                    backgroundImage:
                      'repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.06) 0 1px, transparent 1px 4px)',
                    border: '1px solid rgba(176, 138, 74, 0.45)',
                    marginBottom: '0.4rem',
                  }}
                />
                <span style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                  {swatch.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </TempleFrame>
    </section>
  );
}

function AttireCard({ group, type }) {
  return (
    <div
      style={{
        padding: '1.15rem',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(200, 173, 131, 0.14)',
        border: '1px solid var(--border-gold)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.85rem',
      }}
    >
      <div style={{ flexShrink: 0, marginTop: '0.15rem' }} aria-hidden="true">
        {type === 'ladies' ? (
          <svg width="32" height="44" viewBox="0 0 32 44" fill="none">
            <path
              d="M16 4C18 4 19.5 5.5 19.5 7.5C19.5 9.5 18 11 16 11C14 11 12.5 9.5 12.5 7.5C12.5 5.5 14 4 16 4Z"
              stroke="#B08A4A"
              strokeWidth="1.2"
            />
            <path
              d="M11 14L21 14L24 40H8L11 14Z"
              stroke="#642B35"
              strokeWidth="1.3"
              fill="rgba(176, 138, 74, 0.12)"
            />
            <path d="M11 16L22 28" stroke="#B08A4A" strokeWidth="1.2" />
          </svg>
        ) : (
          <svg width="32" height="44" viewBox="0 0 32 44" fill="none">
            <path
              d="M10 13H22L23 26H9L10 13Z"
              stroke="#642B35"
              strokeWidth="1.3"
              fill="rgba(200, 173, 131, 0.16)"
            />
            <path d="M10 26L8 40H24L22 26" stroke="#B08A4A" strokeWidth="1.3" />
            <path d="M12 13L16 20L20 13" stroke="#B08A4A" strokeWidth="1.2" />
          </svg>
        )}
      </div>

      <div>
        <h3
          className="font-ceremonial text-maroon"
          style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}
        >
          {group.title}
        </h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {group.suggestion}
        </p>
      </div>
    </div>
  );
}

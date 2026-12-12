import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Calendar, MapPin } from 'lucide-react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from '../core/LiteModeContext';
import GoldDivider from '../ui/GoldDivider';
import DiyaLamp from '../ui/ornaments/DiyaLamp';
import LotusMedallion from '../ui/ornaments/LotusMedallion';
import MangoLeafTorana from '../ui/ornaments/MangoLeafTorana';

/**
 * Scene 04 — Ornate Parchment Scroll / Invitation Message
 */
export default function Scene4InvitationMessage() {
  const { invitation, couple, ceremony, venue, meta } = weddingData;
  const { isLiteMode } = useLiteMode();

  const cardRef = useRef(null);
  const parasRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || isLiteMode || !parasRef.current) return;

    const ctx = gsap.context(() => {
      const lines = parasRef.current.querySelectorAll('.invite-line');
      gsap.fromTo(
        lines,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.16,
          ease: 'power2.out',
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, [isLiteMode]);

  const venueLine = [venue.name, venue.city].filter(Boolean).join(', ');

  return (
    <section aria-label="Invitation message" style={{ width: '100%' }}>
      <div
        ref={cardRef}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '680px',
          margin: '0 auto',
          background:
            'linear-gradient(175deg, #FDFBF5 0%, var(--color-ivory) 55%, #EFE4D1 100%)',
          border: '1px solid rgba(176, 138, 74, 0.55)',
          borderRadius: 'var(--radius-lg)',
          padding: 'clamp(1.75rem, 4vw, 2.75rem) clamp(1.25rem, 4vw, 2.5rem)',
          boxShadow: '0 14px 36px rgba(52, 41, 31, 0.08), inset 0 0 28px rgba(200, 173, 131, 0.18)',
          overflow: 'hidden',
        }}
      >
        {/* Deckled Gold Inner Edge */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '8px',
            border: '1px dashed rgba(176, 138, 74, 0.36)',
            borderRadius: 'calc(var(--radius-lg) - 5px)',
            pointerEvents: 'none',
          }}
        />

        {/* Faint Lotus Medallion Backdrop (6% opacity) */}
        <LotusMedallion
          size={280}
          opacity={0.06}
          rotate={!isLiteMode}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <MangoLeafTorana />

          <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)' }}>
            {invitation.ceremonialHeading}
          </p>

          <p
            className="font-script text-maroon"
            style={{ fontSize: 'clamp(1.7rem, 4.5vw, 2.25rem)', marginTop: '0.25rem' }}
          >
            {invitation.scriptAccent}
          </p>

          {/* DiyaLamp Pair beside Heading */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.65rem',
              marginTop: '0.2rem',
            }}
          >
            <DiyaLamp size={26} />
            <h2 className="font-heading gold-text" style={{ fontSize: 'var(--text-xl)' }}>
              {invitation.headline}
            </h2>
            <DiyaLamp size={26} />
          </div>

          <GoldDivider compact />

          {/* Heartfelt Message with Drop-Cap on First Letter */}
          <div
            ref={parasRef}
            className="selectable"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
              maxWidth: '540px',
              margin: '0.4rem auto 1.25rem',
              color: 'var(--text-secondary)',
              fontSize: 'var(--text-sm)',
              lineHeight: 1.75,
              textAlign: 'left',
            }}
          >
            {invitation.paragraphs.map((para, idx) => (
              <p key={idx} className="invite-line">
                {idx === 0 ? (
                  <>
                    <span
                      className="font-heading text-maroon"
                      style={{
                        float: 'left',
                        fontSize: '2.75rem',
                        lineHeight: 0.85,
                        paddingRight: '0.45rem',
                        paddingTop: '0.15rem',
                        fontWeight: 700,
                      }}
                    >
                      {para.charAt(0)}
                    </span>
                    {para.slice(1)}
                  </>
                ) : (
                  para
                )}
              </p>
            ))}
          </div>

          {/* Couple Names (optional blessingBanner & signature hidden if absent) */}
          <div
            style={{
              padding: '0.9rem 0.75rem',
              borderTop: '1px solid rgba(176, 138, 74, 0.24)',
              borderBottom: '1px solid rgba(176, 138, 74, 0.24)',
              marginBottom: '1.1rem',
            }}
          >
            {meta.blessingBanner && (
              <p className="font-ceremonial text-gold" style={{ fontSize: '0.72rem', marginBottom: '0.4rem' }}>
                {meta.blessingBanner}
              </p>
            )}

            <h3
              className="font-heading"
              style={{ fontSize: 'clamp(1.65rem, 4.8vw, 2.35rem)', fontWeight: 600 }}
            >
              <span className="gold-text">{couple.bride.fullName}</span>
              <span
                className="font-script text-maroon"
                style={{ margin: '0 0.45rem', fontSize: '1.05em', fontWeight: 400 }}
              >
                &amp;
              </span>
              <span className="gold-text">{couple.groom.fullName}</span>
            </h3>

            {invitation.signature && (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.4rem', fontStyle: 'italic' }}>
                {invitation.signature}
              </p>
            )}
          </div>

          {/* Date & Venue */}
          <div
            className="selectable"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: 'var(--text-sm)',
              color: 'var(--text-primary)',
            }}
          >
            <p
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontWeight: 600,
                color: 'var(--color-temple-maroon)',
              }}
            >
              <Calendar size={14} color="#7A5A22" />
              <span>
                {ceremony.displayDay}, {ceremony.displayDate} • {ceremony.muhurthamWindow}
              </span>
            </p>

            {venueLine && (
              <p
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <MapPin size={14} color="#7A5A22" />
                <span>{venueLine}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

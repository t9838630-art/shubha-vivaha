import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { weddingData } from '../../data/weddingData';
import GoldDivider from '../ui/GoldDivider';
import TimelineEvent from '../ui/TimelineEvent';
import TimelineLine from '../ui/TimelineLine';

/**
 * Scene 05 — THE WEDDING CELEBRATIONS
 * Alternating Zigzag Timeline (Engagement -> Wedding -> Reception)
 * with continuous 3-layer falling rose petals.
 */
export default function Scene5WeddingAgenda() {
  const { agenda } = weddingData;
  const sectionRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Progressively reveal the central antique-gold timeline line
      if (lineRef.current) {
        tl.fromTo(
          lineRef.current,
          { scaleY: 0 },
          { scaleY: 1, duration: 1.1, ease: 'power2.inOut' }
        );
      }

      // Reveal markers, editorial cards, and images in sequence
      const markers = sectionRef.current?.querySelectorAll('[data-timeline-marker]') || [];
      const cards = sectionRef.current?.querySelectorAll('[data-timeline-card]') || [];
      const media = sectionRef.current?.querySelectorAll('[data-timeline-media]') || [];

      markers.forEach((marker, idx) => {
        tl.fromTo(
          marker,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.8)' },
          idx === 0 ? '-=0.7' : '-=0.35'
        );
      });

      cards.forEach((card, idx) => {
        tl.fromTo(
          card,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.65 },
          idx * 0.22 + 0.25
        );
      });

      media.forEach((imgWrap, idx) => {
        tl.fromTo(
          imgWrap,
          { opacity: 0.5, scale: 1.04 },
          { opacity: 1, scale: 1, duration: 0.75 },
          idx * 0.22 + 0.3
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="The wedding celebrations"
      style={{ width: '100%', maxWidth: '920px', margin: '0 auto' }}
    >
      {/* Editorial Scene Header */}
      <div style={{ marginBottom: '0.75rem' }}>
        <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)' }}>
          {agenda.subheading}
        </p>
        <h2
          className="font-heading text-maroon"
          style={{
            fontSize: 'var(--text-2xl)',
            marginTop: '0.3rem',
            letterSpacing: '0.03em',
          }}
        >
          {agenda.heading}
        </h2>
        <GoldDivider compact />
      </div>

      {/* Alternating Zigzag Timeline (Left-aligned on Mobile) */}
      <div className="timeline-wrapper">
        <TimelineLine lineRef={lineRef} />

        {agenda.events.map((event, index) => (
          <TimelineEvent key={event.id} event={event} index={index} />
        ))}
      </div>
    </section>
  );
}

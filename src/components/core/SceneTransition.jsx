import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from './LiteModeContext';
import LotusMedallion from '../ui/ornaments/LotusMedallion';

gsap.registerPlugin(ScrollTrigger);

/**
 * SceneTransition — Gold-silk curtain wipe (600ms) with lotus bloom,
 * ScrollTrigger in-view reveals on scrollable scenes, and accessible focus sync.
 */
export default function SceneTransition({
  sceneKey,
  sceneLabel,
  direction = 1,
  children,
}) {
  const containerRef = useRef(null);
  const leftCurtainRef = useRef(null);
  const rightCurtainRef = useRef(null);
  const lotusBloomRef = useRef(null);
  const { isLiteMode } = useLiteMode();

  // Sync document.title & move focus to scene heading
  useEffect(() => {
    const { couple } = weddingData;
    const coupleNames = `${couple.bride.firstName} & ${couple.groom.firstName}`;
    if (sceneLabel) {
      document.title = `${sceneLabel} | ${coupleNames}`;
    }

    const el = containerRef.current;
    if (!el) return;
    el.scrollTop = 0;

    const heading = el.querySelector('h1, h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.style.outline = 'none';
      heading.focus({ preventScroll: true });
    }
  }, [sceneKey, sceneLabel]);

  // Curtain wipe / crossfade + ScrollTrigger reveals
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || isLiteMode) {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out' });
      return;
    }

    const ctx = gsap.context(() => {
      // Gold-silk curtain wipe (two panels meeting & parting, 600ms)
      if (leftCurtainRef.current && rightCurtainRef.current && sceneKey !== 'door') {
        const tl = gsap.timeline();
        tl.set([leftCurtainRef.current, rightCurtainRef.current], { opacity: 1 })
          .fromTo(
            leftCurtainRef.current,
            { xPercent: 0 },
            { xPercent: -100, duration: 0.6, ease: 'power3.inOut' }
          )
          .fromTo(
            rightCurtainRef.current,
            { xPercent: 0 },
            { xPercent: 100, duration: 0.6, ease: 'power3.inOut' },
            '<'
          )
          .set([leftCurtainRef.current, rightCurtainRef.current], { opacity: 0 });

        if (lotusBloomRef.current) {
          tl.fromTo(
            lotusBloomRef.current,
            { opacity: 0.85, scale: 0.7 },
            { opacity: 0, scale: 1.25, duration: 0.55, ease: 'power2.out' },
            0
          );
        }
      }

      // Scene entrance elevation
      gsap.fromTo(
        el,
        { opacity: 0, y: direction >= 0 ? 22 : -22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      // In-view ScrollTrigger reveals (16px rise, 80ms stagger, once)
      const revealEls = el.querySelectorAll('[data-reveal]');
      if (revealEls.length > 0) {
        gsap.fromTo(
          revealEls,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              scroller: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [sceneKey, direction, isLiteMode]);

  return (
    <>
      {/* Gold-silk curtain panels */}
      <div
        ref={leftCurtainRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          width: '50vw',
          zIndex: 'var(--z-transition)',
          pointerEvents: 'none',
          opacity: 0,
          background: 'linear-gradient(90deg, #471C24 0%, #642B35 80%, #B08A4A 100%)',
        }}
      />
      <div
        ref={rightCurtainRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          right: 0,
          width: '50vw',
          zIndex: 'var(--z-transition)',
          pointerEvents: 'none',
          opacity: 0,
          background: 'linear-gradient(270deg, #471C24 0%, #642B35 80%, #B08A4A 100%)',
        }}
      />
      <div
        ref={lotusBloomRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 'var(--z-transition)',
          pointerEvents: 'none',
          opacity: 0,
        }}
      >
        <LotusMedallion size={120} opacity={0.9} />
      </div>

      <div ref={containerRef} key={sceneKey} className="scene-viewport" role="region">
        <div className="scene-inner">{children}</div>
      </div>
    </>
  );
}

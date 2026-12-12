import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { RefreshCw, SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from '../core/LiteModeContext';
import { triggerTapHaptic } from '../../utils/haptics';
import GoldDivider from '../ui/GoldDivider';

/**
 * Scene 1 — Traditional Palace Door-Opening Video Entrance
 * Floating gold dust (<=40 particles, 30fps), letter-by-letter couple reveal,
 * lamp-glow pulse ring, and warm gold light-bloom exit transition.
 */
export default function Scene1DoorEntrance({ onEnter, onVideoPlayingChange }) {
  const { entrance, couple, meta } = weddingData;
  const { isLiteMode } = useLiteMode();

  const videoRef = useRef(null);
  const nameLettersRef = useRef(null);
  const goldenVeilRef = useRef(null);
  const endedNamesRef = useRef(null);
  const hasTransitionedRef = useRef(false);

  const [phase, setPhase] = useState('idle');
  const [isStarting, setIsStarting] = useState(false);
  const [isMuted, setIsMuted] = useState(Boolean(entrance.mutedPlayback));
  const [errorMessage, setErrorMessage] = useState('');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    return () => {
      onVideoPlayingChange?.(false);
    };
  }, [onVideoPlayingChange]);

  // Staggered letter-by-letter reveal for couple names
  useEffect(() => {
    if (phase !== 'idle' || isLiteMode || prefersReducedMotion || !nameLettersRef.current) return;
    const ctx = gsap.context(() => {
      const chars = nameLettersRef.current.querySelectorAll('.entrance-char');
      gsap.fromTo(
        chars,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.032,
          ease: 'power2.out',
        }
      );
    }, nameLettersRef);
    return () => ctx.revert();
  }, [phase, isLiteMode, prefersReducedMotion]);

  const handleLoadedData = () => {
    const video = videoRef.current;
    if (video && phase === 'idle') {
      try {
        video.currentTime = 0;
        video.pause();
      } catch {
        // Ignore initial seek errors
      }
    }
  };

  const triggerSingleTransition = useCallback(() => {
    if (hasTransitionedRef.current) return;
    hasTransitionedRef.current = true;
    onVideoPlayingChange?.(false);

    if (prefersReducedMotion || isLiteMode) {
      onEnter();
      return;
    }

    // Warm gold light-bloom expanding from center
    const tl = gsap.timeline({
      onComplete: () => onEnter(),
    });

    if (endedNamesRef.current) {
      tl.fromTo(
        endedNamesRef.current,
        { opacity: 0, y: 14, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power2.out' }
      );
    }

    if (goldenVeilRef.current) {
      tl.fromTo(
        goldenVeilRef.current,
        { opacity: 0, scale: 0.45 },
        {
          opacity: 1,
          scale: 1.4,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        '+=0.25'
      );
    }
  }, [onEnter, onVideoPlayingChange, prefersReducedMotion, isLiteMode]);

  const handleOpenInvitation = async () => {
    if (phase === 'playing' || phase === 'ended' || isStarting || hasTransitionedRef.current) {
      return;
    }

    triggerTapHaptic();

    if (prefersReducedMotion) {
      setPhase('ended');
      triggerSingleTransition();
      return;
    }

    const video = videoRef.current;
    if (!video) {
      setPhase('error');
      setErrorMessage('Entrance video player could not be initialized.');
      return;
    }

    setErrorMessage('');
    setIsStarting(true);

    if (video.readyState < 2) {
      await new Promise((resolve) => {
        const onReady = () => {
          cleanup();
          resolve();
        };
        const cleanup = () => {
          video.removeEventListener('canplay', onReady);
          video.removeEventListener('loadeddata', onReady);
          video.removeEventListener('error', onReady);
        };
        video.addEventListener('canplay', onReady, { once: true });
        video.addEventListener('loadeddata', onReady, { once: true });
        video.addEventListener('error', onReady, { once: true });
        video.load();
      });
    }

    setIsStarting(false);
    setPhase('playing');
    onVideoPlayingChange?.(true);

    try {
      video.currentTime = 0;
      video.muted = Boolean(entrance.mutedPlayback);
      await video.play();
      setIsMuted(video.muted);
    } catch {
      try {
        video.muted = true;
        setIsMuted(true);
        await video.play();
      } catch {
        onVideoPlayingChange?.(false);
        setPhase('error');
        setErrorMessage('Unable to play the entrance video on this device.');
      }
    }
  };

  const handleVideoEnded = () => {
    setPhase('ended');
    triggerSingleTransition();
  };

  const handleVideoError = () => {
    onVideoPlayingChange?.(false);
    setPhase('error');
    setErrorMessage('The entrance video could not be loaded. Please check the video file or skip ahead.');
  };

  const handleRetry = () => {
    triggerTapHaptic();
    const video = videoRef.current;
    setErrorMessage('');
    setPhase('idle');
    if (video) video.load();
  };

  const handleSkip = () => {
    triggerTapHaptic();
    const video = videoRef.current;
    if (video && !video.paused) video.pause();
    triggerSingleTransition();
  };

  const toggleVideoMute = () => {
    triggerTapHaptic();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const brideChars = Array.from(couple.bride.firstName);
  const groomChars = Array.from(couple.groom.firstName);

  return (
    <section aria-label="Palace door entrance" className="entrance-backdrop">
      <div
        className="entrance-stage"
        style={{ aspectRatio: entrance.aspectRatio || '9 / 16' }}
      >
        <video
          ref={videoRef}
          poster={entrance.posterUrl || undefined}
          playsInline
          webkit-playsinline="true"
          preload="metadata"
          loop={false}
          muted={isMuted}
          onLoadedData={handleLoadedData}
          onEnded={handleVideoEnded}
          onError={handleVideoError}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: entrance.objectFit || 'cover',
            objectPosition: entrance.objectPosition || 'center center',
            pointerEvents: 'none',
          }}
        >
          {entrance.videoWebmSrc && (
            <source src={entrance.videoWebmSrc} type="video/webm" />
          )}
          <source src={entrance.videoSrc} type="video/mp4" />
        </video>

        {/* Dark vignette overlay */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 45%, rgba(26, 11, 14, 0.34) 0%, rgba(26, 11, 14, 0.78) 100%)',
            opacity: phase === 'playing' ? 0.12 : phase === 'ended' ? 0.38 : 1,
            transition: 'opacity 0.8s ease',
            pointerEvents: 'none',
          }}
        />

        <FloralCorner position="top-left" dimmed={phase === 'playing'} />
        <FloralCorner position="top-right" dimmed={phase === 'playing'} />
        <FloralCorner position="bottom-left" dimmed={phase === 'playing'} />
        <FloralCorner position="bottom-right" dimmed={phase === 'playing'} />

        {phase === 'idle' && (
          <div
            style={{
              position: 'relative',
              zIndex: 10,
              maxWidth: '640px',
              padding: '2rem 1.35rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {meta.auspiciousInvocation && (
              <p
                className="font-ceremonial"
                style={{
                  fontSize: 'var(--text-xs)',
                  letterSpacing: '0.26em',
                  color: 'var(--color-antique-gold-light)',
                  marginBottom: '0.65rem',
                }}
              >
                {meta.auspiciousInvocation}
              </p>
            )}

            <h1
              className="font-ceremonial"
              style={{
                fontSize: 'clamp(0.85rem, 2.6vw, 1.12rem)',
                letterSpacing: '0.26em',
                color: '#FAF6EE',
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.75)',
                marginBottom: '0.75rem',
              }}
            >
              {entrance.heading}
            </h1>

            <h2
              ref={nameLettersRef}
              className="font-heading"
              aria-label={`${couple.bride.firstName} and ${couple.groom.firstName}`}
              style={{
                fontSize: 'clamp(2.15rem, 6.8vw, 3.85rem)',
                color: '#FAF6EE',
                fontWeight: 600,
                lineHeight: 1.12,
                textShadow: '0 4px 24px rgba(0, 0, 0, 0.75)',
              }}
            >
              <span className="gold-text" style={{ WebkitTextFillColor: 'transparent' }}>
                {brideChars.map((ch, idx) => (
                  <span key={`b-${idx}`} className="entrance-char" style={{ display: 'inline-block' }}>
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </span>
              <span
                className="font-script"
                style={{
                  color: 'var(--color-lamp-glow)',
                  margin: '0 0.45rem',
                  fontSize: '1.05em',
                  fontWeight: 400,
                }}
              >
                &amp;
              </span>
              <span className="gold-text" style={{ WebkitTextFillColor: 'transparent' }}>
                {groomChars.map((ch, idx) => (
                  <span key={`g-${idx}`} className="entrance-char" style={{ display: 'inline-block' }}>
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </span>
            </h2>

            <GoldDivider />

            <button
              type="button"
              onClick={handleOpenInvitation}
              disabled={isStarting}
              className="btn-luxury btn-luxury-gold animate-lamp-ring"
              style={{ marginTop: '0.6rem' }}
            >
              <Sparkles size={15} />
              <span>{isStarting ? 'OPENING...' : entrance.buttonLabel}</span>
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div
            style={{
              position: 'absolute',
              bottom: '5.25rem',
              right: '1.1rem',
              zIndex: 15,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <button
              type="button"
              onClick={toggleVideoMute}
              aria-label={isMuted ? 'Unmute door video' : 'Mute door video'}
              style={floatingChipStyle}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            <button type="button" onClick={handleSkip} style={floatingChipStyle}>
              <span>Skip</span>
              <SkipForward size={13} />
            </button>
          </div>
        )}

        {phase === 'ended' && (
          <div
            ref={endedNamesRef}
            style={{
              position: 'relative',
              zIndex: 12,
              textAlign: 'center',
              padding: '1.5rem',
            }}
          >
            <p
              className="font-ceremonial"
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-antique-gold-light)',
                letterSpacing: '0.24em',
                marginBottom: '0.45rem',
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.75)',
              }}
            >
              Welcome to the Celebration of
            </p>
            <h2
              className="font-heading"
              style={{
                fontSize: 'clamp(2.25rem, 7vw, 4rem)',
                color: '#FAF6EE',
                textShadow: '0 4px 28px rgba(0, 0, 0, 0.85)',
              }}
            >
              {couple.bride.firstName} &amp; {couple.groom.firstName}
            </h2>
          </div>
        )}

        {phase === 'error' && (
          <div
            role="alert"
            style={{
              position: 'relative',
              zIndex: 15,
              maxWidth: '420px',
              margin: '1.25rem',
              padding: '1.75rem 1.5rem',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(26, 11, 14, 0.92)',
              border: '1px solid var(--color-antique-gold)',
              color: 'var(--color-ivory)',
              textAlign: 'center',
              boxShadow: 'var(--shadow-door)',
            }}
          >
            <p className="font-heading" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
              Entrance Video Unavailable
            </p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-sandalwood)', marginBottom: '1.25rem' }}>
              {errorMessage}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={handleRetry} className="btn-luxury btn-luxury-outline">
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
              <button type="button" onClick={handleSkip} className="btn-luxury btn-luxury-gold">
                <SkipForward size={14} />
                <span>Skip to Invitation</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Warm Gold Light-Bloom Transition */}
      <div
        ref={goldenVeilRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 20,
          opacity: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 50%, #FFF9EB 0%, rgba(255, 198, 107, 0.94) 40%, rgba(246, 240, 229, 0.98) 100%)',
        }}
      />
    </section>
  );
}

const floatingChipStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
  minHeight: '40px',
  minWidth: '40px',
  padding: '0.45rem 0.9rem',
  borderRadius: 'var(--radius-pill)',
  border: '1px solid rgba(212, 181, 120, 0.6)',
  background: 'rgba(26, 11, 14, 0.72)',
  color: '#FAF6EE',
  fontFamily: 'var(--font-ceremonial)',
  fontSize: '0.72rem',
  letterSpacing: '0.14em',
  cursor: 'pointer',
  backdropFilter: 'blur(8px)',
};

function FloralCorner({ position, dimmed }) {
  const posStyles = {
    'top-left': { top: '3.6rem', left: '1rem', transform: 'rotate(0deg)' },
    'top-right': { top: '3.6rem', right: '1rem', transform: 'rotate(90deg)' },
    'bottom-right': { bottom: '4.6rem', right: '1rem', transform: 'rotate(180deg)' },
    'bottom-left': { bottom: '4.6rem', left: '1rem', transform: 'rotate(270deg)' },
  };

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        zIndex: 8,
        pointerEvents: 'none',
        opacity: dimmed ? 0.22 : 0.72,
        transition: 'opacity 0.6s ease',
        ...posStyles[position],
      }}
    >
      <path d="M6 34C6 18 18 6 34 6" stroke="#D4B578" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M12 18C12 14.5 14.8 11.5 18.5 11.5C18.5 15 15.6 18 12 18Z"
        fill="rgba(212, 181, 120, 0.28)"
        stroke="#D4B578"
        strokeWidth="1"
      />
      <circle cx="9" cy="9" r="2" fill="#D4B578" />
    </svg>
  );
}

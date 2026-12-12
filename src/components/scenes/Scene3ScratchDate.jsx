import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from '../core/LiteModeContext';
import { triggerTapHaptic } from '../../utils/haptics';
import { triggerWeddingBurst } from '../ui/WeddingParticles';
import GoldDivider from '../ui/GoldDivider';
import TempleFrame from '../ui/TempleFrame';

const REVEAL_THRESHOLD = 0.5;
const GRID_COLS = 32;
const GRID_ROWS = 16;

function playBellChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    gain.connect(ctx.destination);

    [880, 1318.5].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 1.45);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1600);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Scene 03 — Interactive Hammered-Gold Scratch-to-Reveal Wedding Date
 */
export default function Scene3ScratchDate({ onNext, isMusicActive = false }) {
  const { ceremony } = weddingData;
  const { isLiteMode, isLowPower } = useLiteMode();

  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const flakeCanvasRef = useRef(null);
  const dateContentRef = useRef(null);
  const raysRef = useRef(null);

  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const touchedGridRef = useRef(new Uint8Array(GRID_COLS * GRID_ROWS));
  const touchedCountRef = useRef(0);
  const isRevealedRef = useRef(false);
  const flakesRef = useRef([]);

  const [isRevealed, setIsRevealed] = useState(false);
  const [highlightPos, setHighlightPos] = useState({ x: 50, y: 50, active: false });

  const paintHammeredGoldFoil = useCallback((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const width = canvas.width;
    const height = canvas.height;

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#8A6830');
    grad.addColorStop(0.3, '#E8CF94');
    grad.addColorStop(0.55, '#B08A4A');
    grad.addColorStop(0.75, '#F3E2B3');
    grad.addColorStop(1, '#9A7437');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Hammered-gold stippled dimples
    const step = Math.max(10, Math.round(width * 0.028));
    for (let x = 6; x < width; x += step) {
      for (let y = 6; y < height; y += step) {
        const jitterX = ((x * 13 + y * 7) % 5) - 2;
        const jitterY = ((x * 7 + y * 19) % 5) - 2;
        ctx.fillStyle = (x + y) % 2 === 0 ? 'rgba(255, 248, 231, 0.2)' : 'rgba(52, 41, 31, 0.1)';
        ctx.beginPath();
        ctx.arc(x + jitterX, y + jitterY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const pad = Math.max(10, Math.round(width * 0.03));
    ctx.strokeStyle = 'rgba(52, 41, 31, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

    ctx.fillStyle = 'rgba(26, 11, 14, 0.84)';
    ctx.font = `600 ${Math.max(12, Math.round(width * 0.036))}px Cinzel, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH GOLD FOIL', width / 2, height / 2);
  }, []);

  const triggerReveal = useCallback(() => {
    if (isRevealedRef.current) return;
    isRevealedRef.current = true;
    isDrawingRef.current = false;
    setIsRevealed(true);
    triggerTapHaptic();

    if (isMusicActive) {
      playBellChime();
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || isLiteMode) return;

    triggerWeddingBurst('starburst', { x: 0.5, y: 0.48 });
    triggerWeddingBurst('rice');

    if (dateContentRef.current) {
      gsap.fromTo(
        dateContentRef.current,
        { scale: 0.9, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' }
      );
    }

    if (raysRef.current) {
      gsap.fromTo(
        raysRef.current,
        { opacity: 0, rotation: 0 },
        {
          opacity: 0.55,
          rotation: 90,
          duration: 2,
          ease: 'power1.out',
          onComplete: () => {
            gsap.to(raysRef.current, { opacity: 0, duration: 0.6 });
          },
        }
      );
    }
  }, [isMusicActive, isLiteMode]);

  useEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    const flakeCanvas = flakeCanvasRef.current;
    if (!card || !canvas) return;

    const syncCanvasSize = () => {
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (flakeCanvas) {
        flakeCanvas.width = Math.round(rect.width * dpr);
        flakeCanvas.height = Math.round(rect.height * dpr);
      }

      if (!isRevealedRef.current) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        paintHammeredGoldFoil(canvas);
      }
    };

    syncCanvasSize();
    const observer = new ResizeObserver(syncCanvasSize);
    observer.observe(card);
    return () => observer.disconnect();
  }, [paintHammeredGoldFoil]);

  // Foil-flake particle loop while scratching (max 30, 15 if low power)
  useEffect(() => {
    if (isLiteMode) return;
    const flakeCanvas = flakeCanvasRef.current;
    if (!flakeCanvas) return;
    const ctx = flakeCanvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = () => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || flakesRef.current.length === 0) {
        if (flakesRef.current.length === 0) ctx.clearRect(0, 0, flakeCanvas.width, flakeCanvas.height);
        return;
      }
      ctx.clearRect(0, 0, flakeCanvas.width, flakeCanvas.height);
      const next = [];
      for (let i = 0; i < flakesRef.current.length; i++) {
        const f = flakesRef.current[i];
        f.x += f.vx;
        f.y += f.vy;
        f.vy += 0.14;
        f.life -= 0.035;
        if (f.life > 0) {
          ctx.fillStyle = `rgba(243, 226, 179, ${f.life})`;
          ctx.fillRect(f.x, f.y, f.size, f.size * 0.7);
          next.push(f);
        }
      }
      flakesRef.current = next;
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isLiteMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const preventTouchScroll = (e) => {
      if (!isRevealedRef.current) e.preventDefault();
    };
    canvas.addEventListener('touchstart', preventTouchScroll, { passive: false });
    canvas.addEventListener('touchmove', preventTouchScroll, { passive: false });
    return () => {
      canvas.removeEventListener('touchstart', preventTouchScroll);
      canvas.removeEventListener('touchmove', preventTouchScroll);
    };
  }, []);

  const spawnFlake = (x, y) => {
    if (isLiteMode) return;
    const maxFlakes = isLowPower ? 15 : 30;
    if (flakesRef.current.length >= maxFlakes) return;
    flakesRef.current.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 3.5,
      vy: -1 - Math.random() * 2.5,
      size: 3 + Math.random() * 4,
      life: 1,
    });
  };

  const markGridArea = useCallback(
    (x, y, radius, width, height) => {
      const minCol = Math.max(0, Math.floor(((x - radius) / width) * GRID_COLS));
      const maxCol = Math.min(GRID_COLS - 1, Math.floor(((x + radius) / width) * GRID_COLS));
      const minRow = Math.max(0, Math.floor(((y - radius) / height) * GRID_ROWS));
      const maxRow = Math.min(GRID_ROWS - 1, Math.floor(((y + radius) / height) * GRID_ROWS));

      const grid = touchedGridRef.current;
      for (let r = minRow; r <= maxRow; r++) {
        for (let c = minCol; c <= maxCol; c++) {
          const idx = r * GRID_COLS + c;
          if (grid[idx] === 0) {
            grid[idx] = 1;
            touchedCountRef.current += 1;
          }
        }
      }

      if (touchedCountRef.current / (GRID_COLS * GRID_ROWS) >= REVEAL_THRESHOLD) {
        triggerReveal();
      }
    },
    [triggerReveal]
  );

  const getCanvasPoint = (clientX, clientY) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
      pctX: ((clientX - rect.left) / rect.width) * 100,
      pctY: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const eraseStroke = (fromPoint, toPoint) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const brushRadius = Math.max(22, Math.round(canvas.width * 0.068));

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushRadius * 2;

    if (fromPoint) {
      ctx.beginPath();
      ctx.moveTo(fromPoint.x, fromPoint.y);
      ctx.lineTo(toPoint.x, toPoint.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(toPoint.x, toPoint.y, brushRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    spawnFlake(toPoint.x, toPoint.y);
    markGridArea(toPoint.x, toPoint.y, brushRadius, canvas.width, canvas.height);
  };

  const handlePointerDown = (e) => {
    if (isRevealedRef.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    setHighlightPos({ x: pt.pctX, y: pt.pctY, active: true });
    lastPointRef.current = pt;
    eraseStroke(null, pt);
  };

  const handlePointerMove = (e) => {
    if (isRevealedRef.current) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!isLiteMode) {
      setHighlightPos({ x: pt.pctX, y: pt.pctY, active: true });
    }
    if (!isDrawingRef.current) return;
    eraseStroke(lastPointRef.current, pt);
    lastPointRef.current = pt;
  };

  const handlePointerEnd = (e) => {
    setHighlightPos((prev) => ({ ...prev, active: false }));
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <section aria-label="Scratch to reveal wedding date" style={{ width: '100%' }}>
      <TempleFrame>
        <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)' }}>
          {ceremony.auspiciousLabel}
        </p>

        <h2
          className="font-heading gold-text"
          style={{ fontSize: 'var(--text-2xl)', marginTop: '0.35rem' }}
        >
          Save the Sacred Date
        </h2>

        <GoldDivider compact />

        <p
          className="font-ceremonial"
          style={{
            fontSize: '0.72rem',
            letterSpacing: '0.16em',
            color: isRevealed ? 'var(--color-muted-green)' : 'var(--color-temple-maroon)',
            marginBottom: '1.25rem',
          }}
        >
          {isRevealed ? ceremony.scratchRevealedNote : ceremony.scratchPrompt}
        </p>

        {/* Scratch Card */}
        <div
          ref={cardRef}
          data-no-swipe="true"
          style={{
            position: 'relative',
            width: 'min(380px, 100%)',
            height: '196px',
            margin: '0 auto 1.4rem',
            borderRadius: 'var(--radius-md)',
            border: '2px solid var(--color-antique-gold)',
            background:
              'radial-gradient(circle at 50% 40%, #7A3541 0%, var(--color-temple-maroon) 52%, var(--color-temple-maroon-dark) 100%)',
            color: 'var(--color-ivory)',
            overflow: 'hidden',
            boxShadow: isRevealed
              ? '0 0 36px rgba(255, 198, 107, 0.55), 0 12px 28px rgba(52, 41, 31, 0.25)'
              : '0 8px 28px rgba(176, 138, 74, 0.32)',
            transition: 'box-shadow 0.65s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.15rem',
          }}
        >
          {/* Rotating Gold Light Rays on Reveal */}
          <div
            ref={raysRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: '320px',
              height: '320px',
              opacity: 0,
              pointerEvents: 'none',
              background:
                'repeating-conic-gradient(from 0deg, rgba(255, 198, 107, 0.26) 0deg 10deg, transparent 10deg 24deg)',
            }}
          />

          {/* Revealed Date Typography Underneath */}
          <div ref={dateContentRef} aria-live="polite" style={{ position: 'relative', zIndex: 1 }}>
            <p
              className="font-ceremonial"
              style={{
                fontSize: '0.72rem',
                color: 'var(--color-antique-gold-light)',
                letterSpacing: '0.18em',
              }}
            >
              {[ceremony.displayDay, ceremony.lunarCalendarNote].filter(Boolean).join(' • ')}
            </p>

            <p
              className="font-heading"
              style={{
                fontSize: 'clamp(1.9rem, 5.5vw, 2.5rem)',
                margin: '0.3rem 0',
                color: '#FAF6EE',
                fontWeight: 600,
              }}
            >
              {ceremony.displayDate}
            </p>

            <p style={{ fontSize: '0.82rem', color: 'var(--color-sandalwood)' }}>
              Muhurtham: {ceremony.muhurthamWindow}
            </p>
          </div>

          {/* Interactive Hammered-Gold Foil Canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={handlePointerEnd}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              zIndex: 3,
              touchAction: 'none',
              cursor: isRevealed ? 'default' : 'grab',
              opacity: isRevealed ? 0 : 1,
              pointerEvents: isRevealed ? 'none' : 'auto',
              transition: 'opacity 0.7s ease',
            }}
          />

          {/* Pointer-following Specular Highlight */}
          {!isRevealed && !isLiteMode && highlightPos.active && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 4,
                pointerEvents: 'none',
                background: `radial-gradient(circle 90px at ${highlightPos.x}% ${highlightPos.y}%, rgba(255, 250, 235, 0.36) 0%, transparent 100%)`,
              }}
            />
          )}

          {/* Foil-Flake Particle Overlay */}
          {!isLiteMode && (
            <canvas
              ref={flakeCanvasRef}
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 5,
                pointerEvents: 'none',
              }}
            />
          )}
        </div>

        {/* Gilded Reveal Date Button & Next Action */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {!isRevealed ? (
            <button
              type="button"
              onClick={triggerReveal}
              className="btn-luxury btn-luxury-gold"
            >
              <Sparkles size={15} />
              <span>Reveal Date</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                triggerTapHaptic();
                onNext();
              }}
              className="btn-luxury"
            >
              Read Our Invitation
            </button>
          )}
        </div>
      </TempleFrame>
    </section>
  );
}

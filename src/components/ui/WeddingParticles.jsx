import React, { useEffect, useRef, useState } from 'react';
import { useLiteMode } from '../core/LiteModeContext';

const POOL_SIZE = 130;

const PETAL_PALETTES = {
  jasmine: ['#FFFFFF', '#FAF6EE', '#F3ECE0'],
  rose: ['#A62C3C', '#C44557', '#8B1E2E'],
  marigold: ['#E88D14', '#F5A623', '#D96B0B'],
};

const CONFETTI_COLORS = ['#B08A4A', '#FFC66B', '#F6F0E5', '#642B35', '#D99A9C'];

function createEmptyParticle() {
  return {
    active: false,
    kind: 'dust', // 'petals' | 'rice' | 'sparks' | 'dust' | 'starburst' | 'confetti' | 'fireflies'
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 6,
    alpha: 1,
    life: 0,
    maxLife: 1,
    rot: 0,
    vRot: 0,
    swayPhase: 0,
    swaySpeed: 1,
    swayAmp: 15,
    tumblePhase: 0,
    tumbleSpeed: 2,
    color: '#F6F0E5',
    depth: 1,
    oneShot: false,
  };
}

/**
 * Trigger a one-shot particle burst ('rice' | 'starburst' | 'confetti') on the shared canvas.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function triggerWeddingBurst(preset, options = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('wedding-particle-burst', {
      detail: { preset, ...options },
    })
  );
}

/**
 * WeddingParticles — Single fixed full-screen object-pooled Canvas 2D particle system.
 * Supports presets: 'petals', 'rice', 'sparks', 'dust', 'starburst', 'confetti', 'fireflies'.
 */
export default function WeddingParticles({
  preset = null, // string | Array<string | { type, variant, lowCount }>
  paused = false,
  zIndex = 4,
}) {
  const { isLiteMode, isLowPower } = useLiteMode();
  const canvasRef = useRef(null);
  const poolRef = useRef(Array.from({ length: POOL_SIZE }, createEmptyParticle));
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (e) => setReducedMotion(e.matches);
    mqMotion.addEventListener('change', onMotion);

    const mqMobile = window.matchMedia('(max-width: 767px)');
    const onMobile = (e) => setIsMobile(e.matches);
    mqMobile.addEventListener('change', onMobile);

    return () => {
      mqMotion.removeEventListener('change', onMotion);
      mqMobile.removeEventListener('change', onMobile);
    };
  }, []);

  const disabled = isLiteMode || reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || disabled) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scaleFactor = isLowPower ? 0.5 : 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };
    resize();

    const pool = poolRef.current;
    for (let i = 0; i < POOL_SIZE; i++) {
      pool[i].active = false;
    }

    const acquireSlot = () => {
      for (let i = 0; i < POOL_SIZE; i++) {
        if (!pool[i].active) return pool[i];
      }
      return null;
    };

    const initAmbientParticle = (p, type, variant = 'jasmine', randomY = true) => {
      const w = canvas.width;
      const h = canvas.height;
      p.active = true;
      p.kind = type;
      p.oneShot = false;
      p.life = 0;
      p.maxLife = 999;

      if (type === 'petals') {
        const palette =
          variant === 'mixed'
            ? Math.random() < 0.55
              ? PETAL_PALETTES.jasmine
              : PETAL_PALETTES.rose
            : PETAL_PALETTES[variant] || PETAL_PALETTES.jasmine;
        p.color = palette[Math.floor(Math.random() * palette.length)];
        p.depth = Math.random() < 0.3 ? 0.65 : 1;
        p.size = (variant === 'jasmine' ? 5 : 8) * dpr * (0.8 + Math.random() * 0.5) * p.depth;
        p.x = Math.random() * w;
        p.y = randomY ? Math.random() * h : -20 * dpr;
        p.vy = (28 + Math.random() * 26) * dpr * p.depth;
        p.vx = 0;
        p.swayPhase = Math.random() * Math.PI * 2;
        p.swaySpeed = 1.2 + Math.random() * 1.4;
        p.swayAmp = (18 + Math.random() * 22) * dpr;
        p.tumblePhase = Math.random() * Math.PI * 2;
        p.tumbleSpeed = 1.8 + Math.random() * 1.8;
        p.rot = Math.random() * Math.PI * 2;
        p.vRot = (Math.random() - 0.5) * 0.9;
        p.alpha = p.depth < 1 ? 0.5 : 0.82;
      } else if (type === 'sparks') {
        p.color = Math.random() < 0.5 ? '#FFC66B' : '#F3E2B3';
        p.size = (1.5 + Math.random() * 2.4) * dpr;
        p.x = Math.random() * w;
        p.y = randomY ? h * (0.4 + Math.random() * 0.6) : h + 10 * dpr;
        p.vy = -(22 + Math.random() * 34) * dpr;
        p.vx = (Math.random() - 0.5) * 14 * dpr;
        p.maxLife = 3 + Math.random() * 3;
        p.life = randomY ? Math.random() * p.maxLife : 0;
        p.alpha = 0.85;
      } else if (type === 'dust') {
        p.color = '#F3E2B3';
        p.depth = 0.5 + Math.random() * 0.7;
        p.size = (1.8 + Math.random() * 3.2) * dpr * p.depth;
        p.x = Math.random() * w;
        p.y = Math.random() * h;
        p.vx = (Math.random() - 0.5) * 10 * dpr;
        p.vy = -(4 + Math.random() * 10) * dpr;
        p.swayPhase = Math.random() * Math.PI * 2;
        p.swaySpeed = 0.7 + Math.random() * 0.8;
        p.alpha = 0.2 + Math.random() * 0.35;
      } else if (type === 'fireflies') {
        p.color = '#FFC66B';
        p.size = (2.2 + Math.random() * 2) * dpr;
        p.x = Math.random() * w;
        p.y = Math.random() * h;
        p.vx = (Math.random() - 0.5) * 18 * dpr;
        p.vy = (Math.random() - 0.5) * 14 * dpr;
        p.swayPhase = Math.random() * Math.PI * 2;
        p.swaySpeed = 1.6 + Math.random() * 1.4;
        p.alpha = 0.75;
      }
    };

    const spawnOneShot = (burstType, opts = {}) => {
      const w = canvas.width;
      const h = canvas.height;

      if (burstType === 'rice') {
        const count = Math.round(36 * scaleFactor);
        for (let i = 0; i < count; i++) {
          const p = acquireSlot();
          if (!p) break;
          p.active = true;
          p.kind = 'rice';
          p.oneShot = true;
          p.x = w * (0.2 + Math.random() * 0.6);
          p.y = -10 * dpr - Math.random() * 60 * dpr;
          p.vx = (Math.random() - 0.5) * 60 * dpr;
          p.vy = (140 + Math.random() * 120) * dpr;
          p.size = (3 + Math.random() * 2.5) * dpr;
          p.rot = Math.random() * Math.PI;
          p.vRot = (Math.random() - 0.5) * 4;
          p.color = Math.random() < 0.7 ? '#FAF6EE' : '#E8CF94';
          p.life = 0;
          p.maxLife = 2.0;
          p.alpha = 0.9;
        }
      } else if (burstType === 'starburst') {
        const count = Math.round(20 * scaleFactor);
        const cx = (opts.x ?? 0.5) * w;
        const cy = (opts.y ?? 0.5) * h;
        for (let i = 0; i < count; i++) {
          const p = acquireSlot();
          if (!p) break;
          const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
          const speed = (70 + Math.random() * 110) * dpr;
          p.active = true;
          p.kind = 'starburst';
          p.oneShot = true;
          p.x = cx;
          p.y = cy;
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed;
          p.size = (5 + Math.random() * 5) * dpr;
          p.rot = angle;
          p.vRot = (Math.random() - 0.5) * 2.5;
          p.color = Math.random() < 0.5 ? '#FFC66B' : '#F3E2B3';
          p.life = 0;
          p.maxLife = 1.4;
          p.alpha = 1;
        }
      } else if (burstType === 'confetti') {
        const count = Math.round(60 * scaleFactor);
        for (let i = 0; i < count; i++) {
          const p = acquireSlot();
          if (!p) break;
          p.active = true;
          p.kind = 'confetti';
          p.oneShot = true;
          p.x = w * (0.2 + Math.random() * 0.6);
          p.y = h * 0.92;
          p.vx = (Math.random() - 0.5) * 280 * dpr;
          p.vy = -(260 + Math.random() * 240) * dpr;
          p.size = (4 + Math.random() * 5) * dpr;
          p.rot = Math.random() * Math.PI * 2;
          p.vRot = (Math.random() - 0.5) * 6;
          p.color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
          p.life = 0;
          p.maxLife = 4.0;
          p.alpha = 0.95;
        }
      }
    };

    // Normalize up to 2 active ambient presets per scene
    const presetList = (Array.isArray(preset) ? preset : preset ? [preset] : []).slice(0, 2);
    presetList.forEach((item) => {
      const cfg = typeof item === 'string' ? { type: item } : item;
      const baseCounts = {
        petals: cfg.lowCount ? (isMobile ? 8 : 14) : isMobile ? 12 : 24,
        sparks: cfg.lowCount ? (isMobile ? 7 : 14) : isMobile ? 14 : 28,
        dust: cfg.lowCount ? (isMobile ? 10 : 20) : isMobile ? 20 : 40,
        fireflies: isMobile ? 8 : 14,
      };
      const count = Math.round((baseCounts[cfg.type] || 0) * scaleFactor);
      for (let i = 0; i < count; i++) {
        const slot = acquireSlot();
        if (!slot) break;
        initAmbientParticle(slot, cfg.type, cfg.variant, true);
      }
    });

    const onBurst = (e) => {
      if (e.detail?.preset) {
        spawnOneShot(e.detail.preset, e.detail);
      }
    };
    window.addEventListener('wedding-particle-burst', onBurst);
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let lastDraw = lastTime;
    const minFrameMs = isMobile ? 1000 / 30 : 0;

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden || paused) {
        lastTime = now;
        return;
      }
      if (minFrameMs > 0 && now - lastDraw < minFrameMs) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      lastDraw = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;

        p.life += dt;
        if (p.oneShot && p.life >= p.maxLife) {
          p.active = false;
          continue;
        }

        if (p.kind === 'petals') {
          p.swayPhase += p.swaySpeed * dt;
          p.tumblePhase += p.tumbleSpeed * dt;
          p.rot += p.vRot * dt;
          p.x += Math.sin(p.swayPhase) * p.swayAmp * dt;
          p.y += p.vy * dt;

          if (p.y > h + 24 * dpr) {
            p.y = -20 * dpr;
            p.x = Math.random() * w;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(0.35 + Math.abs(Math.cos(p.tumblePhase)) * 0.65, 1);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(p.size * 0.85, -p.size * 0.2, 0, p.size);
          ctx.quadraticCurveTo(-p.size * 0.85, -p.size * 0.2, 0, -p.size);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'sparks') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const progress = p.life / p.maxLife;
          if (progress >= 1 || p.y < -10 * dpr) {
            initAmbientParticle(p, 'sparks', null, false);
          } else {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = Math.sin(progress * Math.PI) * p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (p.kind === 'dust') {
          p.swayPhase += p.swaySpeed * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -10 * dpr) p.y = h + 10 * dpr;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;

          ctx.save();
          ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.swayPhase));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'fireflies') {
          p.swayPhase += p.swaySpeed * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(p.swayPhase));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'rice') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          const fade = Math.max(0, 1 - p.life / p.maxLife);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = fade * p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'starburst') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.rot += p.vRot * dt;
          const fade = Math.max(0, 1 - p.life / p.maxLife);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const r = p.size;
          const ir = r * 0.28;
          ctx.moveTo(0, -r);
          ctx.lineTo(ir, -ir);
          ctx.lineTo(r, 0);
          ctx.lineTo(ir, ir);
          ctx.lineTo(0, r);
          ctx.lineTo(-ir, ir);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-ir, -ir);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'confetti') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 320 * dpr * dt;
          p.vx *= 0.99;
          p.rot += p.vRot * dt;
          const fade = Math.max(0, 1 - p.life / p.maxLife);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = fade * p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wedding-particle-burst', onBurst);
      window.removeEventListener('resize', resize);
    };
  }, [preset, disabled, paused, isMobile, isLowPower]);

  if (disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex,
        opacity: paused ? 0 : 1,
        transition: 'opacity 0.45s ease',
      }}
    />
  );
}

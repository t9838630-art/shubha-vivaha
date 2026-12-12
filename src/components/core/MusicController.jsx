import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from './LiteModeContext';
import { triggerTapHaptic } from '../../utils/haptics';

/**
 * MusicController — Ambient instrumental / Web Audio tanpura drone controller
 * paired with a compact Lite Mode toggle.
 */
export default function MusicController({
  autoStartSignal = false,
  pausedForVideo = false,
  onPlayingChange,
}) {
  const { isLiteMode, toggleLiteMode } = useLiteMode();
  const [isMusicOn, setIsMusicOn] = useState(false);
  const hasAutoStartedRef = useRef(false);
  const audioRef = useRef(null);
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const oscsRef = useRef([]);

  const { audio } = weddingData;
  const displayTrackTitle = audio.audioSrc ? audio.trackTitle : 'Ambient Music';

  const stopOscillatorsImmediate = useCallback((oscs) => {
    oscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
  }, []);

  const stopSynth = useCallback(() => {
    const oscsToStop = oscsRef.current;
    const gainToStop = gainRef.current;
    const ctx = ctxRef.current;

    oscsRef.current = [];
    gainRef.current = null;

    if (oscsToStop.length === 0) return;

    if (gainToStop && ctx && ctx.state !== 'closed') {
      const now = ctx.currentTime;
      gainToStop.gain.cancelScheduledValues(now);
      gainToStop.gain.setValueAtTime(gainToStop.gain.value, now);
      gainToStop.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      setTimeout(() => {
        stopOscillatorsImmediate(oscsToStop);
      }, 480);
    } else {
      stopOscillatorsImmediate(oscsToStop);
    }
  }, [stopOscillatorsImmediate]);

  const startSynth = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (oscsRef.current.length > 0) {
      stopOscillatorsImmediate(oscsRef.current);
      oscsRef.current = [];
    }

    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);

    masterGain.connect(filter);
    filter.connect(ctx.destination);
    gainRef.current = masterGain;

    const frequencies = [146.83, 220.0, 293.66];
    const oscs = frequencies.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.connect(masterGain);
      osc.start();
      return osc;
    });

    oscsRef.current = oscs;
  }, [stopOscillatorsImmediate]);

  // Trigger auto-start once when user leaves entrance
  useEffect(() => {
    if (autoStartSignal && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      queueMicrotask(() => setIsMusicOn(true));
    }
  }, [autoStartSignal]);

  // Synchronize external audio hardware with (isMusicOn && !pausedForVideo)
  const shouldPlay = isMusicOn && !pausedForVideo;

  useEffect(() => {
    if (shouldPlay) {
      if (audio.audioSrc && audioRef.current) {
        audioRef.current.volume = 0.45;
        audioRef.current.play().catch(() => {
          startSynth();
        });
      } else {
        startSynth();
      }
    } else {
      if (audio.audioSrc && audioRef.current) {
        audioRef.current.pause();
      }
      stopSynth();
    }
  }, [shouldPlay, audio.audioSrc, startSynth, stopSynth]);

  // StrictMode-safe unmount cleanup
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      stopOscillatorsImmediate(oscsRef.current);
      oscsRef.current = [];
      gainRef.current = null;
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopOscillatorsImmediate]);

  const toggleMusic = () => {
    triggerTapHaptic();
    setIsMusicOn((prev) => !prev);
  };

  const active = isMusicOn && !pausedForVideo;

  useEffect(() => {
    onPlayingChange?.(active);
  }, [active, onPlayingChange]);

  return (
    <div
      style={{
        position: 'fixed',
        top: '0.55rem',
        right: '0.85rem',
        zIndex: 'var(--z-chrome)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
      }}
    >
      {audio.audioSrc && (
        <audio ref={audioRef} src={audio.audioSrc} loop preload="none" />
      )}

      {/* Lite Mode Toggle */}
      <button
        type="button"
        onClick={() => {
          triggerTapHaptic();
          toggleLiteMode();
        }}
        aria-pressed={isLiteMode}
        aria-label={isLiteMode ? 'Disable Lite mode' : 'Enable Lite mode'}
        title={isLiteMode ? 'Lite mode: On (reduced effects)' : 'Lite mode: Off'}
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          border: '1px solid var(--border-gold-strong)',
          background: isLiteMode
            ? 'var(--color-temple-maroon)'
            : 'rgba(246, 240, 229, 0.88)',
          color: isLiteMode ? 'var(--color-ivory)' : 'var(--color-temple-maroon)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-soft)',
          backdropFilter: 'blur(8px)',
          opacity: isLiteMode ? 1 : 0.82,
          transition: 'all 0.3s ease',
        }}
      >
        <Sparkles size={14} />
      </button>

      <button
        type="button"
        onClick={toggleMusic}
        aria-label={active ? `Mute ${displayTrackTitle}` : `Play ${displayTrackTitle}`}
        title={`${displayTrackTitle} — ${active ? 'Mute' : 'Play'}`}
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          border: '1px solid var(--border-gold-strong)',
          background: active
            ? 'var(--color-temple-maroon)'
            : 'rgba(246, 240, 229, 0.88)',
          color: active ? 'var(--color-ivory)' : 'var(--color-temple-maroon)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-soft)',
          backdropFilter: 'blur(8px)',
          transition: 'all 0.3s ease',
        }}
      >
        {active ? <Volume2 size={16} /> : <VolumeX size={16} />}
      </button>
    </div>
  );
}

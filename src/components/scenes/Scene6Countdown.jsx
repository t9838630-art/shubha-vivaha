import React, { useEffect, useState } from 'react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from '../core/LiteModeContext';
import GoldDivider from '../ui/GoldDivider';
import TempleFrame from '../ui/TempleFrame';

function getRemainingTime(targetISO) {
  const diff = new Date(targetISO).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { completed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    completed: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Scene 6 — Live Muhurtham Countdown
 * Digit tiles animate only the changing digit, backed by a circular gold progress ring.
 */
export default function Scene6Countdown() {
  const { ceremony, countdown, venue } = weddingData;
  const { isLiteMode } = useLiteMode();
  const [timeLeft, setTimeLeft] = useState(() => getRemainingTime(ceremony.muhurthamDateISO));

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) {
        setTimeLeft(getRemainingTime(ceremony.muhurthamDateISO));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [ceremony.muhurthamDateISO]);

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  // Progress ring based on seconds (0..59) or 365-day arc
  const ringRadius = 110;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const secondsFraction = timeLeft.completed ? 1 : (60 - timeLeft.seconds) / 60;
  const dashOffset = ringCircumference * (1 - secondsFraction);

  const venueLine = [venue.name, venue.city].filter(Boolean).join(', ');

  return (
    <section aria-label="Wedding countdown" style={{ width: '100%' }}>
      <TempleFrame>
        <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)' }}>
          {countdown.subheading}
        </p>
        <h2
          className="font-heading gold-text"
          style={{ fontSize: 'var(--text-2xl)', marginTop: '0.35rem' }}
        >
          {countdown.heading}
        </h2>

        <GoldDivider />

        {timeLeft.completed ? (
          <p className="font-script text-maroon" style={{ fontSize: '2.2rem', margin: '1.5rem 0' }}>
            {countdown.completedMessage}
          </p>
        ) : (
          <div style={{ position: 'relative', maxWidth: '540px', margin: '1.1rem auto 1.35rem' }}>
            {/* Circular Gold Progress Ring Backdrop */}
            <svg
              width="250"
              height="250"
              viewBox="0 0 250 250"
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) rotate(-90deg)',
                opacity: 0.24,
                pointerEvents: 'none',
              }}
            >
              <circle
                cx="125"
                cy="125"
                r={ringRadius}
                stroke="rgba(176, 138, 74, 0.35)"
                strokeWidth="2"
                fill="none"
              />
              <circle
                cx="125"
                cy="125"
                r={ringRadius}
                stroke="#B08A4A"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={ringCircumference}
                strokeDashoffset={dashOffset}
                style={{ transition: isLiteMode ? 'none' : 'stroke-dashoffset 0.9s linear' }}
              />
            </svg>

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(62px, 1fr))',
                gap: '0.7rem',
              }}
            >
              {units.map((unit) => (
                <div
                  key={unit.label}
                  style={{
                    padding: '1rem 0.45rem',
                    borderRadius: 'var(--radius-md)',
                    background:
                      'linear-gradient(160deg, var(--color-temple-maroon) 0%, var(--color-temple-maroon-dark) 100%)',
                    border: '1.5px solid var(--color-antique-gold)',
                    color: 'var(--color-ivory)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 248, 231, 0.16), var(--shadow-soft)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    key={unit.value}
                    className={`font-heading ${!isLiteMode ? 'animate-digit' : ''}`}
                    style={{
                      fontSize: 'clamp(1.75rem, 5vw, 2.6rem)',
                      lineHeight: 1,
                      color: '#FAF6EE',
                    }}
                  >
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div
                    className="font-ceremonial"
                    style={{
                      fontSize: '0.72rem',
                      marginTop: '0.45rem',
                      color: 'var(--color-antique-gold-light)',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!timeLeft.completed && (
          <p
            className="font-subheadline text-maroon"
            style={{ fontSize: 'var(--text-lg)', marginBottom: '0.4rem' }}
          >
            {timeLeft.days} {timeLeft.days === 1 ? 'day' : 'days'} until we say &lsquo;I do&rsquo;
          </p>
        )}

        <p className="selectable font-heading text-maroon" style={{ fontSize: 'var(--text-base)' }}>
          {ceremony.displayDate} • {ceremony.muhurthamWindow}
        </p>
        {venueLine && (
          <p className="selectable" style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {venueLine}
          </p>
        )}
      </TempleFrame>
    </section>
  );
}

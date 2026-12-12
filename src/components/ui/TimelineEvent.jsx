import React, { useState } from 'react';
import { Calendar, CalendarPlus, Clock, ExternalLink, MapPin } from 'lucide-react';
import { useLiteMode } from '../core/LiteModeContext';
import { triggerTapHaptic } from '../../utils/haptics';
import PaisleyCorner from './ornaments/PaisleyCorner';

function buildIcsAndDownload(event) {
  // Parse date string like "Wednesday, 17 February 2027" + time like "3:00 PM onwards" or "8:00 AM – 9:30 AM"
  const cleanDate = event.date.replace(/^[A-Za-z]+,\s*/, '');
  const timeMatch = event.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  const baseDate = new Date(cleanDate);

  if (Number.isNaN(baseDate.getTime())) return;

  let hours = 9;
  let mins = 0;
  if (timeMatch) {
    hours = parseInt(timeMatch[1], 10);
    mins = parseInt(timeMatch[2], 10);
    const meridiem = timeMatch[3].toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  }

  baseDate.setHours(hours, mins, 0, 0);
  const endDate = new Date(baseDate.getTime() + 90 * 60 * 1000);

  const fmt = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const location = [event.venueName, event.fullAddress].filter(Boolean).join(', ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shubha Vivaha//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}-${fmt(baseDate)}@shubhavivaha`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(baseDate)}`,
    `DTEND:${fmt(endDate)}`,
    `SUMMARY:${event.title} — ${event.venueName}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * TimelineEvent — Editorial silk-paper composition with gold lotus marker,
 * TempleBorder corners, event icon, Add to Calendar (.ics), and Directions.
 */
export default function TimelineEvent({ event, index }) {
  const {
    id,
    number,
    label,
    title,
    subtitle,
    side,
    isFeatured,
    date,
    time,
    venueName,
    fullAddress,
    imageUrl,
    mapUrl,
  } = event;

  const { isLiteMode, isLowPower } = useLiteMode();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    if (isLiteMode || isLowPower || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setParallax({ x: nx, y: ny });
  };

  const resetParallax = () => setParallax({ x: 0, y: 0 });

  return (
    <article
      className={`timeline-row timeline-row--${side} ${isFeatured ? 'timeline-row--featured' : ''}`}
      data-timeline-row={index}
    >
      {/* Gold Lotus Marker */}
      <div
        className={`timeline-marker ${isFeatured ? 'timeline-marker--featured' : ''}`}
        data-timeline-marker={index}
        aria-hidden="true"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C14.5 6.5 15 10.5 12 14C9 10.5 9.5 6.5 12 2Z"
            fill={isFeatured ? '#642B35' : '#B08A4A'}
          />
          <path
            d="M4 12C8 11 10.5 12.5 12 15C13.5 12.5 16 11 20 12C17 16 14 17.5 12 18C10 17.5 7 16 4 12Z"
            fill={isFeatured ? '#B08A4A' : '#D4B578'}
          />
        </svg>
      </div>

      {/* Silk-Paper Editorial Card */}
      <div
        className="timeline-card"
        data-timeline-card={index}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetParallax}
        style={{ position: 'relative' }}
      >
        {isFeatured && !isLiteMode && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              padding: '2px',
              background:
                'linear-gradient(120deg, transparent 20%, rgba(255, 198, 107, 0.7) 50%, transparent 80%)',
              backgroundSize: '200% 100%',
              animation: 'goldShimmer 5s linear infinite',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              pointerEvents: 'none',
              zIndex: 4,
            }}
          />
        )}

        {/* Image Frame with subtle desktop parallax */}
        <div
          className={`timeline-media ${isFeatured ? 'timeline-media--featured' : ''}`}
          data-timeline-media={index}
          style={{
            background:
              'radial-gradient(circle at 50% 45%, #3B161E 0%, #1A0B0E 85%)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.02)`,
              transition: 'transform 0.35s var(--ease-silk)',
              padding: imageUrl ? '0.4rem' : 0,
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`${title} — ${venueName}`}
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            ) : (
              <EditorialPhotoPlaceholder number={number} title={title} isFeatured={isFeatured} />
            )}
          </div>

          <span
            className="font-heading"
            style={{
              position: 'absolute',
              top: '0.65rem',
              left: '0.75rem',
              fontSize: isFeatured ? '1.85rem' : '1.45rem',
              lineHeight: 1,
              color: 'rgba(250, 246, 238, 0.92)',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.55)',
              pointerEvents: 'none',
            }}
          >
            {number}
          </span>
        </div>

        {/* Editorial Body */}
        <div className="timeline-body" style={{ position: 'relative' }}>
          <PaisleyCorner position="bottom-right" size={20} />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              marginBottom: '0.25rem',
            }}
          >
            <p className="font-ceremonial text-gold" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>
              {label}
            </p>
            <EventCeremonialIcon eventId={id} />
          </div>

          <h3
            className="font-heading text-maroon"
            style={{
              fontSize: isFeatured ? 'clamp(1.7rem, 4vw, 2.2rem)' : 'clamp(1.45rem, 3.5vw, 1.8rem)',
              fontWeight: 600,
              lineHeight: 1.1,
              marginBottom: subtitle ? '0.2rem' : '0.6rem',
            }}
          >
            {title}
          </h3>

          {subtitle && (
            <p
              className="font-subheadline"
              style={{
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.7rem',
              }}
            >
              {subtitle}
            </p>
          )}

          {/* Date & Time */}
          <div
            className="selectable"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.45rem 1rem',
              fontSize: '0.82rem',
              color: 'var(--color-deep-brown)',
              marginBottom: '0.6rem',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calendar size={13} color="#7A5A22" />
              {date}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={13} color="#7A5A22" />
              {time}
            </span>
          </div>

          {/* Venue & Address */}
          <div
            className="selectable"
            style={{
              paddingTop: '0.55rem',
              borderTop: '1px solid rgba(176, 138, 74, 0.25)',
              marginBottom: '0.85rem',
            }}
          >
            <p className="font-heading text-maroon" style={{ fontSize: '1.1rem', fontWeight: 600 }}>
              {venueName}
            </p>
            {fullAddress && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                {fullAddress}
              </p>
            )}
          </div>

          {/* Actions: Directions + Add to Calendar (.ics) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => triggerTapHaptic()}
                className={isFeatured ? 'btn-luxury' : 'btn-luxury btn-luxury-outline'}
                style={{
                  minHeight: '42px',
                  padding: '0.45rem 0.95rem',
                  fontSize: '0.72rem',
                  textDecoration: 'none',
                }}
              >
                <MapPin size={13} />
                <span>Directions</span>
                <ExternalLink size={11} />
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                triggerTapHaptic();
                buildIcsAndDownload(event);
              }}
              className="btn-luxury btn-luxury-outline"
              style={{
                minHeight: '42px',
                padding: '0.45rem 0.9rem',
                fontSize: '0.72rem',
              }}
            >
              <CalendarPlus size={13} />
              <span>Add to Calendar</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function EventCeremonialIcon({ eventId }) {
  if (eventId === 'engagement') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9.5" cy="13" r="5" stroke="#B08A4A" strokeWidth="1.4" />
        <circle cx="14.5" cy="11" r="5" stroke="#642B35" strokeWidth="1.4" />
      </svg>
    );
  }
  if (eventId === 'wedding') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3C14.8 7.2 16.5 10.5 16 14C15.5 16.8 14 18.5 12 18.5C10 18.5 8.5 16.8 8 14C7.5 10.5 9.2 7.2 12 3Z"
          fill="rgba(255, 198, 107, 0.45)"
          stroke="#B08A4A"
          strokeWidth="1.3"
        />
        <path d="M6 21H18" stroke="#642B35" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4C13.8 7 14 9 12 11C10 9 10.2 7 12 4Z" fill="#FFC66B" stroke="#B08A4A" strokeWidth="1" />
      <path d="M5 14H19C18 17.5 15.5 19.5 12 19.5C8.5 19.5 6 17.5 5 14Z" fill="#B08A4A" />
    </svg>
  );
}

function EditorialPhotoPlaceholder({ number, title, isFeatured }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: isFeatured
          ? 'radial-gradient(circle at 50% 35%, rgba(212, 181, 120, 0.36) 0%, #642B35 58%, #3A151C 100%)'
          : 'radial-gradient(circle at 50% 35%, rgba(200, 173, 131, 0.35) 0%, #52242C 62%, #2E1318 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        color: 'var(--color-ivory)',
      }}
    >
      <span
        className="font-script"
        style={{
          fontSize: isFeatured ? '2.25rem' : '1.85rem',
          color: 'var(--color-antique-gold-light)',
          lineHeight: 1.1,
        }}
      >
        {title}
      </span>
      <span
        className="font-ceremonial"
        style={{
          fontSize: '0.72rem',
          letterSpacing: '0.16em',
          color: 'rgba(246, 240, 229, 0.78)',
          marginTop: '0.35rem',
        }}
      >
        Chapter {number}
      </span>
    </div>
  );
}

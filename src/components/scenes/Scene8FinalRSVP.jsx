import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
} from 'lucide-react';
import { weddingData } from '../../data/weddingData';
import { useLiteMode } from '../core/LiteModeContext';
import { triggerTapHaptic } from '../../utils/haptics';
import { triggerWeddingBurst } from '../ui/WeddingParticles';
import GoldDivider from '../ui/GoldDivider';
import TempleFrame from '../ui/TempleFrame';
import MangoLeafTorana from '../ui/ornaments/MangoLeafTorana';
import LotusMedallion from '../ui/ornaments/LotusMedallion';

/**
 * Scene 8 — Final Invitation, Mini-Map Venue & Gilded RSVP
 */
export default function Scene8FinalRSVP({ onBackToStart }) {
  const { rsvp, venue, couple, ceremony, meta } = weddingData;
  const { isLiteMode } = useLiteMode();

  const [formState, setFormState] = useState({
    guestName: '',
    attending: 'yes',
    guestsCount: '2',
    mealPreference: rsvp.mealOptions[0],
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const venueLocationLine = [venue.hall, venue.address, venue.city].filter(Boolean).join(' • ');
  const sanitizedPhone = rsvp.contactPhone ? rsvp.contactPhone.replace(/[^\d+]/g, '') : '';

  useEffect(() => {
    if (submitted && !isLiteMode) {
      triggerWeddingBurst('confetti');
    }
  }, [submitted, isLiteMode]);

  const handleShare = async () => {
    triggerTapHaptic();
    const shareTitle = `${couple.bride.firstName} & ${couple.groom.firstName} | ${meta.title}`;
    const shareText = `You are invited to the wedding of ${couple.bride.firstName} & ${couple.groom.firstName} on ${ceremony.displayDate} at ${venue.name}, ${venue.city}.`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // Fall through to WhatsApp if cancelled or unsupported
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const submitRsvp = async () => {
    if (isSubmitting) return;

    const trimmedName = formState.guestName.trim();
    if (trimmedName.length < 2) {
      setSubmitError('Please enter your full name (at least 2 characters).');
      return;
    }

    const endpoint = import.meta.env.VITE_RSVP_ENDPOINT;
    if (!endpoint) {
      if (import.meta.env.DEV) {
        console.warn(
          '[RSVP] VITE_RSVP_ENDPOINT is not configured. Keeping local confirmation behavior.'
        );
      }
      triggerTapHaptic();
      setSubmitError('');
      setSubmitted(true);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const payload = {
        guestName: trimmedName,
        attending: formState.attending,
        guestsCount: formState.attending === 'yes' ? formState.guestsCount : '0',
        mealPreference: formState.attending === 'yes' ? formState.mealPreference : 'N/A',
        message: formState.message.trim(),
        timestamp: new Date().toISOString(),
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Request failed (${res.status})`);

      triggerTapHaptic();
      setSubmitted(true);
    } catch {
      setSubmitError('We could not send your RSVP right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitRsvp();
  };

  return (
    <section aria-label="Final invitation and RSVP" style={{ width: '100%' }}>
      <TempleFrame>
        <MangoLeafTorana />

        <p className="font-ceremonial text-gold" style={{ fontSize: 'var(--text-xs)' }}>
          {rsvp.subheading}
        </p>
        <h2
          className="font-heading gold-text"
          style={{ fontSize: 'var(--text-2xl)', marginTop: '0.3rem' }}
        >
          {rsvp.heading}
        </h2>

        <GoldDivider compact />

        {/* Two-column desktop layout: Mini-Map Venue + Gilded RSVP Form */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem',
            alignItems: 'start',
            textAlign: 'left',
            marginTop: '0.5rem',
          }}
        >
          {/* Illustrated Mini-Map Venue Card */}
          <div
            style={{
              padding: '1.15rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(200, 173, 131, 0.16)',
              border: '1px solid var(--border-gold)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            {/* Illustrated Gold Mini-Map */}
            <div
              aria-hidden="true"
              style={{
                position: 'relative',
                height: '120px',
                borderRadius: '8px',
                overflow: 'hidden',
                border: '1px solid rgba(176, 138, 74, 0.4)',
                background:
                  'radial-gradient(circle at 50% 50%, rgba(255, 198, 107, 0.18), rgba(100, 43, 53, 0.12)), repeating-linear-gradient(0deg, rgba(176,138,74,0.12) 0 1px, transparent 1px 22px), repeating-linear-gradient(90deg, rgba(176,138,74,0.12) 0 1px, transparent 1px 22px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                className={!isLiteMode ? 'animate-lamp-ring' : undefined}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'var(--color-temple-maroon)',
                  border: '2px solid var(--color-lamp-glow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MapPin size={18} color="#FFC66B" />
              </div>
            </div>

            <div className="selectable">
              <p className="font-heading text-maroon" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                {venue.name}
              </p>
              {venueLocationLine && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {venueLocationLine}
                </p>
              )}
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                {ceremony.displayDay}, {ceremony.displayDate} • {ceremony.muhurthamWindow}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              {venue.mapUrl && (
                <a
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => triggerTapHaptic()}
                  className="btn-luxury btn-luxury-outline"
                  style={{ padding: '0.5rem 0.95rem', textDecoration: 'none', flex: '1 1 auto' }}
                >
                  <MapPin size={14} />
                  <span>Open in Maps</span>
                  <ExternalLink size={12} />
                </a>
              )}
              <button
                type="button"
                onClick={handleShare}
                className="btn-luxury btn-luxury-outline"
                style={{ padding: '0.5rem 0.95rem', flex: '1 1 auto' }}
              >
                <Share2 size={14} />
                <span>Share this invitation</span>
              </button>
            </div>
          </div>

          {/* Gilded RSVP Card / Confirmation */}
          <div style={{ position: 'relative' }}>
            {submitted ? (
              <div
                style={{
                  position: 'relative',
                  padding: '2rem 1.25rem',
                  textAlign: 'center',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-gold)',
                  background: 'rgba(255, 252, 247, 0.85)',
                  overflow: 'hidden',
                }}
              >
                <LotusMedallion
                  size={200}
                  opacity={0.08}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <CheckCircle2
                    size={40}
                    color="#64735A"
                    style={{ margin: '0 auto 0.75rem', display: 'block' }}
                  />
                  <h3 className="font-heading text-maroon" style={{ fontSize: '1.6rem' }}>
                    {rsvp.thankYouTitle}, {formState.guestName.trim()}
                  </h3>
                  <p
                    style={{
                      fontSize: 'var(--text-sm)',
                      color: 'var(--text-secondary)',
                      maxWidth: '420px',
                      margin: '0.5rem auto 1.25rem',
                    }}
                  >
                    {rsvp.thankYouMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      triggerTapHaptic();
                      setSubmitted(false);
                    }}
                    className="btn-luxury btn-luxury-outline"
                  >
                    Update Response
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                style={{
                  display: 'grid',
                  gap: '0.9rem',
                  padding: '1.15rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-gold)',
                  background: 'rgba(255, 252, 247, 0.82)',
                }}
              >
                <label style={labelStyle}>
                  <span className="font-ceremonial" style={labelTextStyle}>Full Name *</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Your name"
                    value={formState.guestName}
                    onChange={(e) => {
                      setFormState({ ...formState, guestName: e.target.value });
                      if (submitError) setSubmitError('');
                    }}
                    style={inputStyle}
                  />
                </label>

                {/* Radio Chips for Attendance */}
                <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                  <legend className="font-ceremonial" style={{ ...labelTextStyle, marginBottom: '0.4rem' }}>
                    Attendance
                  </legend>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                    {[
                      { value: 'yes', label: 'Joyfully Accepts' },
                      { value: 'no', label: 'Regretfully Declines' },
                    ].map((opt) => {
                      const active = formState.attending === opt.value;
                      return (
                        <label
                          key={opt.value}
                          style={{
                            minHeight: '44px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.45rem 0.65rem',
                            borderRadius: 'var(--radius-pill)',
                            border: active
                              ? '1.5px solid var(--color-temple-maroon)'
                              : '1px solid var(--border-gold-strong)',
                            background: active
                              ? 'var(--color-temple-maroon)'
                              : 'rgba(255, 252, 247, 0.9)',
                            color: active ? 'var(--color-ivory)' : 'var(--color-temple-maroon)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <input
                            type="radio"
                            name="attending"
                            value={opt.value}
                            checked={active}
                            onChange={(e) => {
                              triggerTapHaptic();
                              setFormState({ ...formState, attending: e.target.value });
                            }}
                            style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                          />
                          {opt.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {formState.attending === 'yes' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
                    <label style={labelStyle}>
                      <span className="font-ceremonial" style={labelTextStyle}>Number of Guests</span>
                      <select
                        value={formState.guestsCount}
                        onChange={(e) => setFormState({ ...formState, guestsCount: e.target.value })}
                        style={inputStyle}
                      >
                        {['1', '2', '3', '4', '5+'].map((n) => (
                          <option key={n} value={n}>{n} {n === '1' ? 'Guest' : 'Guests'}</option>
                        ))}
                      </select>
                    </label>

                    <label style={labelStyle}>
                      <span className="font-ceremonial" style={labelTextStyle}>Sadya Preference</span>
                      <select
                        value={formState.mealPreference}
                        onChange={(e) => setFormState({ ...formState, mealPreference: e.target.value })}
                        style={inputStyle}
                      >
                        {rsvp.mealOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}

                <label style={labelStyle}>
                  <span className="font-ceremonial" style={labelTextStyle}>
                    Blessings for {couple.bride.firstName} &amp; {couple.groom.firstName}
                  </span>
                  <textarea
                    rows={2}
                    placeholder="Share a warm note or blessing..."
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </label>

                {submitError && (
                  <div
                    role="alert"
                    style={{
                      padding: '0.7rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(100, 43, 53, 0.1)',
                      border: '1px solid rgba(100, 43, 53, 0.35)',
                      color: 'var(--color-temple-maroon)',
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.65rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span>{submitError}</span>
                    <button
                      type="button"
                      onClick={submitRsvp}
                      disabled={isSubmitting}
                      className="btn-luxury btn-luxury-outline"
                      style={{ minHeight: '40px', padding: '0.35rem 0.8rem' }}
                    >
                      <RefreshCw size={13} />
                      <span>Retry</span>
                    </button>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: rsvp.deadlineNote ? 'space-between' : 'flex-end',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  {rsvp.deadlineNote && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {rsvp.deadlineNote}
                    </span>
                  )}
                  <button type="submit" disabled={isSubmitting} className="btn-luxury btn-luxury-gold">
                    <Send size={14} />
                    <span>{isSubmitting ? 'Sending...' : 'Confirm RSVP'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer: Monogram + Back to Start (+ optional contact if provided) */}
        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid rgba(176, 138, 74, 0.25)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <span className="font-heading text-maroon" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
            {meta.monogram}
          </span>

          {(rsvp.contactPhone || rsvp.contactEmail) && (
            <div className="selectable" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem' }}>
              {rsvp.contactPhone && (
                <a href={`tel:${sanitizedPhone}`} style={{ color: 'var(--color-temple-maroon)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Phone size={13} color="#7A5A22" />
                  {rsvp.contactPhone}
                </a>
              )}
              {rsvp.contactEmail && (
                <a href={`mailto:${rsvp.contactEmail}`} style={{ color: 'var(--color-temple-maroon)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Mail size={13} color="#7A5A22" />
                  {rsvp.contactEmail}
                </a>
              )}
            </div>
          )}

          {onBackToStart && (
            <button
              type="button"
              onClick={() => {
                triggerTapHaptic();
                onBackToStart();
              }}
              className="btn-luxury btn-luxury-outline"
              style={{ minHeight: '42px', padding: '0.4rem 0.95rem' }}
            >
              <RotateCcw size={13} />
              <span>Back to start</span>
            </button>
          )}
        </div>
      </TempleFrame>
    </section>
  );
}

const labelStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.3rem',
};

const labelTextStyle = {
  fontSize: '0.72rem',
  color: 'var(--color-temple-maroon)',
  letterSpacing: '0.12em',
};

const inputStyle = {
  width: '100%',
  minHeight: '44px',
  padding: '0.6rem 0.8rem',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-gold-strong)',
  background: 'rgba(255, 252, 247, 0.96)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)',
  fontSize: '0.9rem',
};

import React from 'react';
import { weddingData } from '../../data/weddingData';

/**
 * ErrorBoundary — Graceful fallback showing key wedding details if a runtime error occurs.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error);
    }
  }

  render() {
    if (this.state.hasError) {
      const { couple, ceremony, venue, meta } = weddingData;
      return (
        <main
          className="luxury-canvas"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 1.25rem',
            textAlign: 'center',
          }}
        >
          <div className="temple-card" style={{ maxWidth: '520px' }}>
            <p className="font-ceremonial text-gold" style={{ fontSize: '0.75rem' }}>
              {meta.title}
            </p>
            <h1
              className="font-heading text-maroon"
              style={{ fontSize: 'var(--text-2xl)', margin: '0.5rem 0' }}
            >
              {couple.bride.firstName} &amp; {couple.groom.firstName}
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              {ceremony.displayDay}, {ceremony.displayDate} • {ceremony.muhurthamWindow}
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {venue.name}, {venue.city}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-luxury"
            >
              Reload Invitation
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

import React from 'react';

/**
 * ProgressIndicator — Thin gold thread with a travelling lotus bead & accessible nav.
 */
export default function ProgressIndicator({
  scenes,
  currentIndex,
  onSelectScene,
  isTransitioning,
}) {
  const progressPercent = ((currentIndex + 1) / scenes.length) * 100;

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 'var(--z-chrome)',
        padding: '0.65rem 1rem 0.45rem',
        background:
          'linear-gradient(180deg, rgba(246, 240, 229, 0.96) 0%, rgba(246, 240, 229, 0) 100%)',
        pointerEvents: 'none',
      }}
    >
      {/* Thin gold thread with travelling lotus bead */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'rgba(176, 138, 74, 0.2)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPercent}%`,
            background: 'linear-gradient(90deg, var(--color-antique-gold), var(--color-temple-maroon))',
            transition: 'width 0.6s var(--ease-silk)',
            position: 'relative',
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            style={{
              position: 'absolute',
              right: '-6px',
              top: '-4px',
              filter: 'drop-shadow(0 0 4px rgba(255, 198, 107, 0.7))',
            }}
          >
            <path d="M8 1C10 4.5 10 8 8 11C6 8 6 4.5 8 1Z" fill="#B08A4A" />
            <circle cx="8" cy="11" r="2.2" fill="#642B35" stroke="#F3E2B3" strokeWidth="0.8" />
          </svg>
        </div>
      </div>

      {/* Scene dots & current label */}
      <div
        style={{
          maxWidth: '1020px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'auto',
          paddingRight: '5.6rem', // Leave space for MusicController + Lite Mode toggle
        }}
      >
        <span
          className="font-ceremonial progress-scene-label"
          style={{
            fontSize: '0.72rem',
            color: 'var(--color-temple-maroon)',
            letterSpacing: '0.14em',
          }}
        >
          {scenes[currentIndex]?.label}
        </span>

        <nav
          aria-label="Invitation sections"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.05rem',
            marginLeft: 'auto',
          }}
        >
          {scenes.map((scene, index) => {
            const isActive = index === currentIndex;
            return (
              <button
                key={scene.key}
                type="button"
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Go to ${scene.label}`}
                title={scene.label}
                disabled={isTransitioning}
                onClick={() => onSelectScene(index)}
                style={{
                  minWidth: '32px',
                  minHeight: '32px',
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isTransitioning ? 'default' : 'pointer',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: isActive ? '18px' : '7px',
                    height: '7px',
                    borderRadius: 'var(--radius-pill)',
                    background: isActive
                      ? 'var(--color-temple-maroon)'
                      : index < currentIndex
                        ? 'var(--color-antique-gold)'
                        : 'rgba(122, 90, 34, 0.38)',
                    transition: 'all 0.35s var(--ease-silk)',
                  }}
                />
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

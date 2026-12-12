import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { weddingData } from '../../data/weddingData';
import ProgressIndicator from './ProgressIndicator';
import MusicController from './MusicController';
import SceneTransition from './SceneTransition';
import NavigationControls from '../ui/NavigationControls';
import WeddingParticles from '../ui/WeddingParticles';
import BokehLayer from '../ui/BokehLayer';
import DesktopTemplePillars from '../ui/ornaments/DesktopTemplePillars';

import Scene1DoorEntrance from '../scenes/Scene1DoorEntrance';
import Scene2CoupleReveal from '../scenes/Scene2CoupleReveal';
import Scene3ScratchDate from '../scenes/Scene3ScratchDate';

const Scene4InvitationMessage = lazy(() => import('../scenes/Scene4InvitationMessage'));
const Scene5WeddingAgenda = lazy(() => import('../scenes/Scene5WeddingAgenda'));
const Scene6Countdown = lazy(() => import('../scenes/Scene6Countdown'));
const Scene7DressCode = lazy(() => import('../scenes/Scene7DressCode'));
const Scene8FinalRSVP = lazy(() => import('../scenes/Scene8FinalRSVP'));

function SceneFallback() {
  return (
    <div
      style={{
        minHeight: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-ceremonial)',
        fontSize: '0.75rem',
        letterSpacing: '0.16em',
      }}
    >
      Loading...
    </div>
  );
}

/**
 * SceneController — Orchestrates the single-scene full-screen experience,
 * keyboard & swipe navigation, desktop pillars, bokeh, petals, and audio.
 */
export default function SceneController() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [musicAutoStart, setMusicAutoStart] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMusicActive, setIsMusicActive] = useState(false);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const { scenes } = weddingData;
  const totalScenes = scenes.length;

  const goToScene = useCallback(
    (targetIndex) => {
      if (
        isTransitioning ||
        targetIndex < 0 ||
        targetIndex >= totalScenes ||
        targetIndex === currentIndex
      ) {
        return;
      }
      setDirection(targetIndex > currentIndex ? 1 : -1);
      setIsTransitioning(true);
      if (currentIndex === 0 && targetIndex !== 0) {
        setIsVideoPlaying(false);
        setMusicAutoStart(true);
      }
      setCurrentIndex(targetIndex);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 450);
    },
    [currentIndex, isTransitioning, totalScenes]
  );

  const handleNext = useCallback(() => {
    goToScene(currentIndex + 1);
  }, [currentIndex, goToScene]);

  const handlePrev = useCallback(() => {
    goToScene(currentIndex - 1);
  }, [currentIndex, goToScene]);

  const handleDoorOpened = useCallback(() => {
    setIsVideoPlaying(false);
    setMusicAutoStart(true);
    goToScene(1);
  }, [goToScene]);

  // Pause all infinite animations when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        document.documentElement.setAttribute('data-tab-hidden', 'true');
      } else {
        document.documentElement.removeAttribute('data-tab-hidden');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.documentElement.removeAttribute('data-tab-hidden');
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const handleTouchStart = (e) => {
    const target = e.target;
    if (
      target?.closest(
        '[data-no-swipe="true"], input, textarea, select, option, button, a'
      )
    ) {
      touchStartX.current = null;
      return;
    }

    let node = target;
    while (node && node !== e.currentTarget) {
      if (node.classList?.contains('scene-viewport')) break;
      const style = window.getComputedStyle(node);
      const isScrollableY =
        (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
        node.scrollHeight > node.clientHeight;
      const isScrollableX =
        (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
        node.scrollWidth > node.clientWidth;
      if (isScrollableY || isScrollableX) {
        touchStartX.current = null;
        return;
      }
      node = node.parentElement;
    }

    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const currentKey = scenes[currentIndex]?.key;

  const getSceneParticlePreset = () => {
    switch (currentKey) {
      case 'door':
        return [
          { type: 'dust', lowCount: true },
          { type: 'sparks', lowCount: true },
        ];
      case 'couple':
        return { type: 'petals', variant: 'mixed' };
      case 'invitation':
        return { type: 'petals', variant: 'jasmine', lowCount: true };
      case 'agenda':
        return { type: 'petals', variant: 'marigold' };
      case 'countdown':
        return 'sparks';
      case 'dresscode':
        return 'dust';
      case 'scratch':
      case 'rsvp':
      default:
        return null;
    }
  };

  const renderScene = () => {
    switch (currentKey) {
      case 'door':
        return (
          <Scene1DoorEntrance
            onEnter={handleDoorOpened}
            onVideoPlayingChange={setIsVideoPlaying}
          />
        );
      case 'couple':
        return <Scene2CoupleReveal onNext={handleNext} />;
      case 'scratch':
        return <Scene3ScratchDate onNext={handleNext} isMusicActive={isMusicActive} />;
      case 'invitation':
        return <Scene4InvitationMessage />;
      case 'agenda':
        return <Scene5WeddingAgenda />;
      case 'countdown':
        return <Scene6Countdown />;
      case 'dresscode':
        return <Scene7DressCode />;
      case 'rsvp':
        return <Scene8FinalRSVP onBackToStart={() => goToScene(0)} />;
      default:
        return (
          <Scene1DoorEntrance
            onEnter={handleDoorOpened}
            onVideoPlayingChange={setIsVideoPlaying}
          />
        );
    }
  };

  return (
    <main
      className="luxury-canvas"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {currentIndex > 0 && <BokehLayer />}
      {currentIndex > 0 && <DesktopTemplePillars />}
      <WeddingParticles
        preset={getSceneParticlePreset()}
        paused={isVideoPlaying}
        zIndex={currentKey === 'door' ? 6 : 4}
      />

      <ProgressIndicator
        scenes={scenes}
        currentIndex={currentIndex}
        onSelectScene={goToScene}
        isTransitioning={isTransitioning}
      />

      <MusicController
        autoStartSignal={musicAutoStart}
        pausedForVideo={isVideoPlaying && weddingData.entrance.muteMusicDuringVideo}
        onPlayingChange={setIsMusicActive}
      />

      <SceneTransition
        sceneKey={scenes[currentIndex].key}
        sceneLabel={scenes[currentIndex].label}
        direction={direction}
      >
        <Suspense fallback={<SceneFallback />}>{renderScene()}</Suspense>
      </SceneTransition>

      <NavigationControls
        currentIndex={currentIndex}
        totalScenes={totalScenes}
        onPrev={handlePrev}
        onNext={handleNext}
        isTransitioning={isTransitioning}
      />
    </main>
  );
}

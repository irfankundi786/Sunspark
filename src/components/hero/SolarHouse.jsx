import React, { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';
import { afterLoad } from '../../lib/motion';
import { t } from '../../lib/i18n';

// Three.js lives in its own chunk, downloaded only when live 3D is enabled
const SolarHouseScene = lazy(() => import('./SolarHouseScene'));

class PosterOnError extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// `sizes` asks for less than full sharpness on phones, so the picture arrives sooner
const Poster = ({ hidden }) => (
  <img
    src="/hero/solar-house.webp"
    srcSet="/hero/solar-house-780.webp 780w, /hero/solar-house-1040.webp 1040w, /hero/solar-house.webp 1400w"
    sizes="(max-width: 639px) 66vw, (max-width: 1023px) 100vw, 62vw"
    alt={t('Illustration of a modern house at sunset with solar panels on its roof, and an inverter and battery on the side wall')}
    width="1400"
    height="1120"
    fetchpriority="high"
    className={`w-full h-full transition-opacity duration-700 ${hidden ? 'opacity-0' : 'opacity-100'}`}
  />
);

/**
 * Poster first; the live scene fades in over it once its first frames are drawn.
 * With `progress` it plays the desktop film. The `film:` classes place the poster for each mode.
 */
export function SolarHouse({ live, progress, scroll, className = '' }) {
  const frameRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!live) return;
    // The page loads completely before any 3D is downloaded
    return afterLoad(() => setEnabled(true));
  }, [live]);

  // Stop rendering while the hero is off-screen
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  const showPoster = () => {
    setReady(false);
    setEnabled(false);
  };

  return (
    <div ref={frameRef} className={`pointer-events-none ${className}`}>
      <FilmSun progress={scroll} />
      <div className="film:hidden hero-sun ambient absolute w-[46%] aspect-square right-[4%] top-[6%]" aria-hidden="true" />
      {/* In the film: same framing as the first camera shot, so the hand-over is seamless */}
      <div className="absolute inset-0 film:inset-auto film:top-1/2 film:left-[72%] film:-translate-x-1/2 film:-translate-y-1/2 film:w-[min(72%,calc(100svh*1.25))] film:aspect-[5/4]">
        <Poster hidden={ready} />
      </div>
      {enabled && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
          <PosterOnError onError={showPoster}>
            <Suspense fallback={null}>
              <SolarHouseScene key={progress ? 'film' : 'still'} active={visible} progress={progress} onReady={() => setReady(true)} onLost={showPoster} />
            </Suspense>
          </PosterOnError>
        </div>
      )}
    </div>
  );
}

/** The sun sinks behind the house as the film begins, then stars come out for the last shot. */
function FilmSun({ progress }) {
  const y = useTransform(progress, [0, 0.33], ['0%', '55%']);
  const opacity = useTransform(progress, [0.05, 0.3], [1, 0]);
  const night = useTransform(progress, [0.6, 0.95], [0, 1]);
  return (
    <div className="hidden film:block" aria-hidden="true">
      <motion.div style={{ opacity: night }} className="hero-night absolute inset-0" />
      <motion.div style={{ y, opacity }} className="absolute right-[3%] top-[8%] w-[min(34%,58svh)] aspect-square">
        <div className="hero-sun ambient w-full h-full" />
      </motion.div>
    </div>
  );
}

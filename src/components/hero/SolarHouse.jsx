import React, { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';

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

const Poster = ({ className, hidden, style }) => (
  <motion.img
    src="/hero/solar-house.webp"
    srcSet="/hero/solar-house-1040.webp 1040w, /hero/solar-house.webp 1400w"
    sizes="(max-width: 639px) 128vw, (max-width: 1023px) 100vw, 62vw"
    alt="Illustration of a modern house at sunset with solar panels on its roof, and an inverter and battery on the side wall"
    width="1400"
    height="1120"
    fetchpriority="high"
    style={style}
    className={`transition-opacity duration-700 ${hidden ? 'opacity-0' : 'opacity-100'} ${className}`}
  />
);

/**
 * Poster first; the live scene fades in over it once its first frames are drawn.
 * With `progress` it fills the stage for the desktop film, otherwise it sits in a 5:4 box.
 */
export function SolarHouse({ live, progress, className = '' }) {
  const frameRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!live) return;
    // Let the headline and buttons become interactive before loading 3D
    const start = () => setEnabled(true);
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1200);
    return () => clearTimeout(id);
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
    <div ref={frameRef} className={`pointer-events-none ${progress ? 'absolute inset-0' : `relative aspect-[5/4] ${className}`}`}>
      {progress ? (
        <>
          <FilmSun progress={progress} />
          {/* Same framing as the first camera shot, so the hand-over is seamless */}
          <div className="absolute top-1/2 left-[72%] -translate-x-1/2 -translate-y-1/2 w-[min(72%,calc(100svh*1.25))] aspect-[5/4]">
            <Poster hidden={ready} className="w-full h-full" />
          </div>
        </>
      ) : (
        <>
          <div className="hero-sun ambient absolute w-[46%] aspect-square right-[4%] top-[6%]" aria-hidden="true" />
          <Poster hidden={ready} className="absolute inset-0 w-full h-full" />
        </>
      )}
      {enabled && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
          <PosterOnError onError={showPoster}>
            <Suspense fallback={null}>
              <SolarHouseScene active={visible} progress={progress} onReady={() => setReady(true)} onLost={showPoster} />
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
    <div aria-hidden="true">
      <motion.div style={{ opacity: night }} className="hero-night absolute inset-0" />
      <motion.div style={{ y, opacity }} className="absolute right-[3%] top-[8%] w-[min(34%,58svh)] aspect-square">
        <div className="hero-sun ambient w-full h-full" />
      </motion.div>
    </div>
  );
}

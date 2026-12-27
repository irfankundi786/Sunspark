import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE } from '../../lib/motion';

const VIEWPORT = { once: true, margin: '0px 0px -80px 0px' };

/** Fade and rise on first view. `depth` adds a slight scale, for cards arriving from behind the page. */
export const Reveal = ({ delay = 0, depth = false, className, children }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: depth ? 48 : 24, scale: depth ? 0.95 : 1 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={VIEWPORT}
    transition={{ duration: DURATION.base, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

/** Image wipe: a clipped frame opens while the picture settles back to its true size. */
export const ImageReveal = ({ delay = 0, className = '', children }) => {
  const reduced = useReducedMotion();
  if (reduced) return <div className={`overflow-hidden ${className}`}>{children}</div>;
  const transition = { duration: DURATION.slow, delay, ease: EASE };
  return (
    <motion.div className={className} initial="hidden" whileInView="shown" viewport={VIEWPORT}>
      <motion.div
        className="w-full h-full overflow-hidden rounded-[inherit]"
        variants={{ hidden: { clipPath: 'inset(100% 0% 0% 0%)' }, shown: { clipPath: 'inset(0% 0% 0% 0%)' } }}
        transition={transition}
      >
        <motion.div className="w-full h-full" variants={{ hidden: { scale: 1.25 }, shown: { scale: 1 } }} transition={transition}>
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const SectionHeading = ({ id, title, children, className = '', onNavy = false }) => (
  <Reveal className={`max-w-3xl ${className}`}>
    <h2 id={id} className={`text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance ${onNavy ? 'text-white' : 'text-on-surface'}`}>
      {title}
    </h2>
    {children && (
      <p className={`mt-5 text-lg md:text-xl leading-relaxed ${onNavy ? 'text-white/80' : 'text-on-surface-variant'}`}>{children}</p>
    )}
  </Reveal>
);

/** Section shell. Decorative `.ambient` animations inside only run while it is on screen. */
export const Section = ({ id, tone = 'light', sheet = false, className = '', children, ...props }) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const tones = { light: 'bg-surface', soft: 'section-soft', navy: 'on-navy section-navy text-white' };
  return (
    <section
      ref={ref}
      id={id}
      data-inview={inView}
      className={`relative isolate overflow-clip ${tones[tone]} ${sheet ? 'sheet' : ''} py-20 md:py-32 ${className}`}
      {...props}
    >
      {/* Ambient light: always on navy, and on every section in dark mode */}
      <div className={`aurora ambient ${tone === 'navy' ? '' : 'aurora-night'}`} aria-hidden="true" />
      {children}
    </section>
  );
};

/** Card that leans toward the mouse. Touch and reduced-motion visitors get a still card. */
export const Tilt = ({ max = 7, className = '', children }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const onPointerMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const box = ref.current.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    const { style } = ref.current;
    style.setProperty('--ry', `${(x - 0.5) * 2 * max}deg`);
    style.setProperty('--rx', `${(0.5 - y) * 2 * max}deg`);
    style.setProperty('--gx', `${x * 100}%`);
    style.setProperty('--gy', `${y * 100}%`);
  };
  const reset = () => {
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };
  return (
    <div className="tilt-stage h-full" onPointerMove={onPointerMove} onPointerLeave={reset}>
      <div ref={ref} className={`tilt group h-full ${className}`}>{children}</div>
    </div>
  );
};

/** Counts from the previous value to the new one. Screen readers only get the final value. */
export const AnimatedNumber = ({ value, format }) => {
  const ref = useRef(null);
  const previous = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const controls = animate(previous.current, value, {
      duration: reduced ? 0 : 0.8,
      ease: EASE,
      onUpdate: (v) => {
        previous.current = v;
        if (ref.current) ref.current.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, reduced]);
  return (
    <>
      <span ref={ref} aria-hidden="true">{format(value)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
};

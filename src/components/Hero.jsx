import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SolarHouse } from './hero/SolarHouse';
import { SOLAR_WALLET_URL, whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { canRender3D, useMediaQuery, useReducedMotion } from '../lib/motion';

const consultationLink = () => whatsappLink(
  t('Hi! I would like a free consultation about a solar system with SunSpark Solar Solution.')
);

const SCENES = [
  { title: 'Panels catch the light', text: 'Every cell on the roof turns daylight into DC power, with nothing moving and nothing to refuel.' },
  { title: 'The inverter puts it to work', text: 'It converts DC into the AC your home uses, runs your load first, and sends what is left to the battery.' },
  { title: 'And the evening runs on sunshine', text: 'After dark, stored energy takes over. The battery is sized around what you want to keep running.' },
];

/** Words rise into place one after another. Pure CSS, so it plays before any JavaScript arrives. */
const RisingWords = ({ text, from = 0, className = '' }) =>
  text.split(' ').map((word, i) => (
    <React.Fragment key={i}>
      <span className="inline-block overflow-hidden rtl:overflow-visible align-bottom pb-[0.12em] -mb-[0.12em]">
        <span className={`hero-word inline-block ${className}`} style={{ animationDelay: `${(from + i) * 0.05}s` }}>{word}</span>
      </span>{' '}
    </React.Fragment>
  ));

const Intro = () => (
  <>
    <h1 id="hero-heading" className="text-[2.7rem] sm:text-6xl xl:text-[5rem] 2xl:text-[5.5rem] font-extrabold tracking-tight leading-[1.02]">
      <RisingWords text={t('Power your future with')} />
      <RisingWords text={t('smarter solar energy')} from={4} className="text-solar" />
    </h1>
    <p style={{ animationDelay: '0.3s' }} className="hero-rise mt-6 text-lg xl:text-xl text-white/85 leading-relaxed max-w-lg">
      {t('Reliable solar solutions for homes, businesses, and agriculture, designed to help you make better use of the power of the sun.')}
    </p>
    <div style={{ animationDelay: '0.4s' }} className="hero-rise mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
      <a href={consultationLink()} target="_blank" rel="noopener noreferrer" className="btn-solar group px-7 py-4">
        {t('Get a Free Consultation')} <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
      </a>
      <a href="#services" className="btn-glass px-7 py-4">{t('Explore Solar Solutions')}</a>
    </div>
    <a
      style={{ animationDelay: '0.5s' }}
      href={SOLAR_WALLET_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="hero-rise mt-4 self-center sm:self-start inline-flex items-center gap-1.5 min-h-11 font-semibold text-white/85 hover:text-solar underline underline-offset-4 decoration-white/40 transition-colors"
    >
      {t('Solar Wallet (Energy Only)')} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
    </a>
  </>
);

/** Must match the test in index.html, which adds the `film` class before the first paint. */
const FILM_QUERY = '(min-width: 1024px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * One layout with two modes. On desktop (`film:` classes) the stage stays pinned while ordinary
 * scrolling moves the camera through four shots. Everywhere else it is a normal section: tablets
 * get a lighter live scene, phones and reduced motion the still image.
 */
export const Hero = () => {
  const ref = useRef(null);
  const wide = useMediaQuery(FILM_QUERY);
  const tablet = useMediaQuery('(min-width: 768px)');
  const reduced = useReducedMotion();
  const [capable, setCapable] = useState(null); // null until checked in the browser
  // Phones never start WebGL, so they are not even probed for it
  useEffect(() => {
    if (tablet) setCapable(canRender3D());
  }, [tablet]);
  const live = Boolean(capable && tablet && !reduced);
  const film = live && wide;

  useEffect(() => {
    if (capable !== null) document.documentElement.classList.toggle('film', film);
  }, [capable, film]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Whole numbers show a caption; halves are the camera moves between two shots, with no text over them
  const [shot, setShot] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const nearest = Math.round(p * 3);
    setShot(Math.abs(p * 3 - nearest) < 0.32 ? nearest : Math.floor(p * 3) + 0.5);
  });
  const at = (i) => (shot === i ? 'now' : shot > i ? 'past' : 'next');

  return (
    <section ref={ref} id="home" data-inview="true" aria-labelledby="hero-heading" className="on-navy hero-sky relative -mt-20 overflow-clip text-white film:h-[400svh]">
      <div className="relative flex flex-col lg:block film:hero-sky film:sticky film:top-0 film:h-svh film:overflow-hidden">
        <div className="hero-scrim rtl:-scale-x-100 hidden film:block absolute inset-0 z-[1] pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 wrap film:h-full">
          <div className="relative film:h-full">
            <div data-at={at(0)} className="shot pt-32 sm:pt-36 lg:pt-20 lg:w-[48%] lg:min-h-[min(50rem,100svh)] flex flex-col justify-center film:w-[46%]"><Intro /></div>
            {SCENES.map(({ title, text }, i) => (
              <div key={title} data-at={at(i + 1)} className="shot shot-scene w-[32%] max-w-[27rem]">
                <h2 className="text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance">{t(title)}</h2>
                <p className="mt-5 text-xl text-white/85 leading-relaxed">{t(text)}</p>
                {i === SCENES.length - 1 && (
                  <a href="#services" className="btn-solar group self-start mt-8 px-7 py-4">
                    {t('Explore Solar Solutions')} <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
        <SolarHouse
          live={live} progress={film ? scrollYProgress : undefined} scroll={scrollYProgress}
          className="relative aspect-[5/4] w-[128%] -ms-[14%] sm:w-full sm:ms-0 rtl:-scale-x-100 lg:absolute lg:end-[max(0px,calc(50%-var(--wrap)/2))] lg:top-1/2 lg:-translate-y-[45%] lg:w-[min(62%,49.6rem)] film:inset-0 film:w-full film:aspect-auto film:translate-y-0"
        />
        <div className="hidden film:flex [@media(max-height:790px)]:!hidden absolute z-10 bottom-8 inset-x-0 wrap items-center gap-4" aria-hidden="true">
          <div className="w-44 h-0.5 bg-white/20 rounded-full overflow-hidden">
            <motion.div className="h-full bg-solar origin-left rtl:origin-right" style={{ scaleX: scrollYProgress }} />
          </div>
          <span className={`text-sm text-white/75 transition-opacity duration-500 ${shot === 0 ? 'opacity-100' : 'opacity-0'}`}>{t('Scroll to follow the power')}</span>
        </div>
      </div>
    </section>
  );
};

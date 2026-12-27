import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SolarHouse } from './hero/SolarHouse';
import { SOLAR_WALLET_URL, whatsappLink } from '../lib/contact';
import { EASE, canRender3D, useMediaQuery } from '../lib/motion';

const CONSULTATION_LINK = whatsappLink(
  'Hi! I would like a free consultation about a solar system with SunSpark Solar Solution.'
);

const SCENES = [
  { title: 'Panels catch the light', text: 'Every cell on the roof turns daylight into DC power, with nothing moving and nothing to refuel.' },
  { title: 'The inverter puts it to work', text: 'It converts DC into the AC your home uses, runs your load first, and sends what is left to the battery.' },
  { title: 'And the evening runs on sunshine', text: 'After dark, stored energy takes over. The battery is sized around what you want to keep running.' },
];

/** Words rise into place one after another from behind a mask. */
const RisingWords = ({ text, from = 0, className }) =>
  text.split(' ').map((word, i) => (
    <React.Fragment key={i}>
      <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
        <motion.span
          className={`inline-block ${className || ''}`}
          initial={{ y: '105%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: (from + i) * 0.07, ease: EASE }}
        >
          {word}
        </motion.span>
      </span>{' '}
    </React.Fragment>
  ));

const rise = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

const Intro = () => (
  <>
    <h1 id="hero-heading" className="text-[2.7rem] sm:text-6xl xl:text-[5rem] 2xl:text-[5.5rem] font-extrabold tracking-tight leading-[1.02]">
      <RisingWords text="Power your future with" />
      <RisingWords text="smarter solar energy" from={4} className="text-solar" />
    </h1>
    <motion.p {...rise(0.45)} className="mt-6 text-lg xl:text-xl text-white/85 leading-relaxed max-w-lg">
      Reliable solar solutions for homes, businesses, and agriculture, designed to help you make better use of the power of the sun.
    </motion.p>
    <motion.div {...rise(0.55)} className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
      <a href={CONSULTATION_LINK} target="_blank" rel="noopener noreferrer" className="btn-solar group px-7 py-4">
        Get a Free Consultation <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </a>
      <a href="#services" className="btn-glass px-7 py-4">Explore Solar Solutions</a>
    </motion.div>
    <motion.a
      {...rise(0.65)}
      href={SOLAR_WALLET_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 self-center sm:self-start inline-flex items-center gap-1.5 min-h-11 font-semibold text-white/85 hover:text-solar underline underline-offset-4 decoration-white/40 transition-colors"
    >
      Solar Wallet (Energy Only) <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
    </motion.a>
  </>
);

/** Desktop: the stage stays pinned while ordinary scrolling moves the camera through four shots. */
function HeroFilm() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [shot, setShot] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setShot(Math.min(3, Math.round(p * 3))));

  const layer = (active, before) =>
    `absolute inset-y-0 left-0 flex flex-col justify-center transition-[opacity,translate,visibility] duration-500 ease-out ${
      active ? 'opacity-100 translate-y-0 visible' : `opacity-0 invisible ${before ? '-translate-y-10' : 'translate-y-10'}`
    }`;

  return (
    <section ref={ref} id="home" data-inview="true" aria-labelledby="hero-heading" className="on-navy relative h-[400svh] -mt-20 text-white">
      <div className="hero-sky sticky top-0 h-svh overflow-hidden">
        <SolarHouse live progress={scrollYProgress} />
        <div className="hero-scrim absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative h-full max-w-7xl 2xl:max-w-[92rem] mx-auto px-8">
          <div className="relative h-full pt-20">
            <div className={`${layer(shot === 0, true)} w-[46%] pt-20`}><Intro /></div>
            {SCENES.map(({ title, text }, i) => (
              <div key={title} className={`${layer(shot === i + 1, shot > i + 1)} w-[33%] pt-20`}>
                <h2 className="text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance">{title}</h2>
                <p className="mt-5 text-xl text-white/85 leading-relaxed">{text}</p>
                {i === SCENES.length - 1 && (
                  <a href="#services" className="btn-solar group self-start mt-8 px-7 py-4">
                    Explore Solar Solutions <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="absolute bottom-8 inset-x-0 max-w-7xl 2xl:max-w-[92rem] mx-auto px-8 flex items-center gap-4" aria-hidden="true">
          <div className="w-44 h-0.5 bg-white/20 rounded-full overflow-hidden">
            <motion.div className="h-full bg-solar origin-left" style={{ scaleX: scrollYProgress }} />
          </div>
          <span className={`text-sm text-white/75 transition-opacity duration-500 ${shot === 0 ? 'opacity-100' : 'opacity-0'}`}>Scroll to follow the power</span>
        </div>
      </div>
    </section>
  );
}

/** Tablets get a lighter live scene; phones and reduced motion get the still image. */
const HeroStill = ({ live }) => (
  <section id="home" data-inview="true" aria-labelledby="hero-heading" className="on-navy hero-sky relative -mt-20 overflow-hidden text-white">
    <div className="relative max-w-7xl mx-auto lg:min-h-[min(50rem,100svh)] flex flex-col lg:block pt-20">
      <div className="relative z-10 px-4 sm:px-8 pt-12 sm:pt-16 lg:pt-20 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[48%] flex flex-col justify-center">
        <Intro />
      </div>
      <SolarHouse live={live} className="w-[128%] -ml-[14%] sm:w-full sm:ml-0 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-[45%] lg:w-[62%]" />
    </div>
  </section>
);

export const Hero = () => {
  const isDesktop = useMediaQuery('(min-width: 1024px) and (min-height: 600px) and (hover: hover) and (pointer: fine)');
  const isPhone = useMediaQuery('(max-width: 767px)');
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  // Phones never start WebGL, so they are not even probed for it
  const [capable] = useState(() => !isPhone && canRender3D());
  const live = capable && !reduced;
  return live && isDesktop ? <HeroFilm /> : <HeroStill live={live && !isPhone} />;
};

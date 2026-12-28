import React, { useRef } from 'react';
import { motion, useScroll } from 'motion/react';
import { useReducedMotion } from '../lib/motion';
import { ArrowRight } from 'lucide-react';
import { PROCESS } from '../data/site';
import { t } from '../lib/i18n';
import { ImageReveal, Reveal, Section, SectionHeading } from './ui/Reveal';

const StartLink = () => (
  <a href="#contact" className="btn-solar px-7 py-4">{t('Book a consultation')} <ArrowRight className="w-5 h-5" aria-hidden="true" /></a>
);

export const Process = () => {
  const listRef = useRef(null);
  const reduced = useReducedMotion();
  // The line fills as the steps pass the middle of the screen
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 65%', 'end 65%'] });

  return (
    <Section id="process" aria-labelledby="process-heading" tone="soft">
      <div className="wrap grid lg:grid-cols-2 gap-12 lg:gap-20">
        <div className="lg:sticky lg:top-28 self-start">
          <SectionHeading id="process-heading" title={t('From first call to switch-on')} />
          <ImageReveal delay={0.1} className="mt-8 aspect-[4/3] rounded-[2rem]">
            <img
              src="/projects/photos/3b.webp" width="538" height="376" loading="lazy"
              alt={t('Installers fixing solar panels to a raised steel frame, seen from below')}
              className="w-full h-full object-cover"
            />
          </ImageReveal>
          <Reveal delay={0.15} className="mt-8 max-lg:hidden"><StartLink /></Reveal>
        </div>

        <ol ref={listRef} className="relative">
          <div className="absolute start-6 top-6 bottom-24 w-0.5 -translate-x-1/2 rtl:translate-x-1/2 bg-surface-container-highest" aria-hidden="true">
            <motion.div className="w-full h-full bg-solar origin-top" style={{ scaleY: reduced ? 1 : scrollYProgress }} />
          </div>
          {PROCESS.map((step, i) => (
            <li key={step.title} className="group relative ps-20 pb-12 last:pb-0">
              <span className="absolute start-0 top-0 w-12 h-12 rounded-full bg-navy-900 dark:bg-navy-700 text-solar font-display text-lg font-bold flex items-center justify-center transition-[background-color,color,scale] duration-300 group-hover:bg-solar group-hover:text-navy-900 group-hover:scale-110" aria-hidden="true">
                {i + 1}
              </span>
              <Reveal>
                <h3 className="font-display text-2xl font-bold text-on-surface pt-2">{t(step.title)}</h3>
                <p className="mt-2 text-lg text-on-surface-variant leading-relaxed max-w-md">{t(step.text)}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="lg:hidden"><StartLink /></div>
      </div>
    </Section>
  );
};

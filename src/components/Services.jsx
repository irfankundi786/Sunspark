import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { SOLUTIONS } from '../data/site';
import { useMediaQuery } from '../lib/motion';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

// Each service has its own time of day
const SKIES = [
  'radial-gradient(60% 70% at 74% 30%, #ffb45a80, transparent 70%), linear-gradient(150deg, #142b52, #3a4f7a)',
  'radial-gradient(60% 70% at 74% 20%, #8fd0ff73, transparent 70%), linear-gradient(150deg, #0c2a55, #1f5f9c)',
  'radial-gradient(60% 70% at 74% 20%, #ffe28a66, transparent 70%), linear-gradient(150deg, #0b2f33, #2b6b52)',
  'radial-gradient(60% 70% at 74% 30%, #ffcf6b73, transparent 70%), linear-gradient(150deg, #2c2140, #7a4a3a)',
];

/** On desktop the cards pin and stack; earlier ones shrink back as the next arrives. */
function ServiceCard({ solution, index, total, progress, stacked, onEnquire }) {
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.04]);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], ['5%', '-5%']);

  return (
    <li ref={ref} className={stacked ? 'sticky' : ''} style={stacked ? { top: `calc(6.25rem + ${index * 1.1}rem)` } : undefined}>
      <motion.article
        style={{ background: SKIES[index], ...(stacked && { scale }) }}
        className="spot group relative origin-top grid lg:grid-cols-[5fr_6fr] items-center rounded-[2rem] lg:rounded-[2.5rem] overflow-hidden ring-1 ring-white/15 lg:h-[min(34rem,calc(100svh-11rem))]"
      >
        <div className="relative z-10 p-6 pt-0 sm:p-10 sm:pt-0 lg:p-14 max-lg:order-2">
          <h3 className="text-3xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] text-balance">{solution.name}</h3>
          <p className="mt-4 text-lg lg:text-xl text-white/90 leading-relaxed">{solution.text}</p>
          <a
            href="#contact"
            onClick={() => onEnquire(solution.name)}
            aria-label={`Ask about ${solution.name}`}
            className="btn-glass mt-7 px-6 py-3.5"
          >
            Ask about this <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>
        </div>
        <motion.div style={stacked ? { y: drift } : undefined} className="lg:-ml-10">
          <img
            src={solution.image} alt={solution.alt} width="1200" height="960" loading="lazy"
            className="w-full transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
          />
        </motion.div>
      </motion.article>
    </li>
  );
}

export const Services = ({ onEnquire }) => {
  const listRef = useRef(null);
  const reduced = useReducedMotion();
  const roomy = useMediaQuery('(min-width: 1024px) and (min-height: 640px)');
  const stacked = roomy && !reduced;
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start start', 'end end'] });

  return (
    <Section id="services" aria-labelledby="services-heading" tone="navy">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-8">
        <SectionHeading id="services-heading" title="Four kinds of solar, each built for its job" onNavy className="mb-12 md:mb-16">
          Choose the one closest to yours and we will take it from there.
        </SectionHeading>

        <ul ref={listRef} className="spots space-y-6 lg:space-y-10">
          {SOLUTIONS.map((solution, i) => (
            <ServiceCard key={solution.name} solution={solution} index={i} total={SOLUTIONS.length} progress={scrollYProgress} stacked={stacked} onEnquire={onEnquire} />
          ))}
        </ul>

        <Reveal className="mt-10 text-lg text-white/80">
          We also help with <strong className="text-white">energy storage</strong> and with <strong className="text-white">repair and maintenance</strong>.{' '}
          <a href="#contact" onClick={() => onEnquire('Repair, maintenance or storage')} className="inline-block py-2 font-bold text-solar underline underline-offset-4">Tell us what you need</a>
        </Reveal>
      </div>
    </Section>
  );
};

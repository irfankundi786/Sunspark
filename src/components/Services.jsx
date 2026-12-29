import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { SOLUTIONS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { useMediaQuery, useReducedMotion } from '../lib/motion';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

// Each service has its own time of day. The variables are the lighter dark-mode shades in index.css
const SKIES = [
  'radial-gradient(60% 70% at 74% 30%, #ffb45a80, transparent 70%), linear-gradient(150deg, var(--sky-home, #142b52), #3a4f7a)',
  'radial-gradient(60% 70% at 74% 20%, #8fd0ff73, transparent 70%), linear-gradient(150deg, var(--sky-shop, #0c2a55), #1f5f9c)',
  'radial-gradient(60% 70% at 74% 20%, #ffe28a66, transparent 70%), linear-gradient(150deg, var(--sky-farm, #0b2f33), #2b6b52)',
  'radial-gradient(60% 70% at 74% 30%, #ffcf6b73, transparent 70%), linear-gradient(150deg, var(--sky-mill, #2c2140), #7a4a3a)',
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
        className={`spot group relative origin-top grid lg:grid-cols-[5fr_6fr] items-center rounded-[2rem] lg:rounded-[2.5rem] overflow-hidden ring-1 ring-white/15 ${stacked ? 'lg:h-[min(36rem,calc(100svh-11rem))]' : 'lg:min-h-[34rem]'}`}
      >
        <div className="relative z-10 p-6 pt-0 sm:p-10 sm:pt-0 lg:p-12 lg:pe-0 max-lg:order-2">
          <h3 className="text-3xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.08] text-balance">{t(solution.name)}</h3>
          <p className="mt-3 text-lg text-white/90 leading-relaxed">{t(solution.text)}</p>
          <p className="mt-5 font-bold">{t('For a faster quote, send us:')}</p>
          <ul className="mt-2 space-y-1.5">
            {solution.send.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-white/90"><Check className="w-5 h-5 mt-0.5 shrink-0 text-solar" aria-hidden="true" />{t(item)}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#contact" onClick={() => onEnquire(solution.name)} aria-label={t('Get a quote: {name}', { name: t(solution.name) })} className="btn-solar px-6 py-3 whitespace-nowrap max-sm:px-4 max-sm:flex-auto">
              {t('Get a quote')} <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </a>
            <a
              href={whatsappLink(`${t('Hi! I am interested in {name}. I can share:', { name: t(solution.name) })}\n${solution.send.map((item) => `- ${t(item)}`).join('\n')}`)}
              target="_blank" rel="noopener noreferrer" aria-label={t('Send details on WhatsApp: {name}', { name: t(solution.name) })} className="btn-glass px-6 py-3 whitespace-nowrap max-sm:px-4 max-sm:flex-auto"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('WhatsApp')}
            </a>
          </div>
        </div>
        <motion.div style={stacked ? { y: drift } : undefined} className="lg:-ms-10 rtl:-scale-x-100">
          <img
            src={solution.image} alt={t(solution.alt)} width="1200" height="960" loading="lazy"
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
  const roomy = useMediaQuery('(min-width: 1024px) and (min-height: 740px)');
  const stacked = roomy && !reduced;
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start start', 'end end'] });

  return (
    <Section id="services" aria-labelledby="services-heading" tone="navy">
      <div className="relative wrap">
        <SectionHeading id="services-heading" title={t('Four kinds of solar, each built for its job')} onNavy className="mb-8 md:mb-12">
          {t('Solar installation for homes, businesses, tube-wells and flour mills (chakis). Choose the one closest to yours and we will take it from there.')}
        </SectionHeading>

        <ul ref={listRef} className="spots space-y-6 lg:space-y-10">
          {SOLUTIONS.map((solution, i) => (
            <ServiceCard key={solution.name} solution={solution} index={i} total={SOLUTIONS.length} progress={scrollYProgress} stacked={stacked} onEnquire={onEnquire} />
          ))}
        </ul>

        <Reveal className="mt-10 text-lg text-white/80">
          {t('We also help with energy storage, and with repair and maintenance.')}{' '}
          <a href="#contact" onClick={() => onEnquire('Repair, maintenance or storage')} className="inline-block py-2 font-bold text-solar underline underline-offset-4">{t('Tell us what you need')}</a>
        </Reveal>
      </div>
    </Section>
  );
};

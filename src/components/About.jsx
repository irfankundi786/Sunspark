import React from 'react';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { OFFICES, TEAM } from '../data/site';
import { t } from '../lib/i18n';
import { ImageReveal, Reveal, Section, SectionHeading } from './ui/Reveal';

const SUN_PATH = 'M20 170C150 170 190 30 300 30S450 170 580 170';

/** A sunny day in one picture: solar output against what a home uses. Illustrative, so it has no figures. */
const SolarDay = () => (
  <figure className="mt-auto pt-6">
    <svg viewBox="0 0 600 190" className="w-full rtl:-scale-x-100" aria-hidden="true">
      <defs>
        <linearGradient id="day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc42e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffc42e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${SUN_PATH}Z`} fill="url(#day)" />
      <path d={SUN_PATH} fill="none" stroke="#ffc42e" strokeWidth="3" />
      <path d="M20 128C80 96 110 112 160 132S290 124 350 128 440 58 500 62 560 104 580 118" fill="none" stroke="#5cb8f2" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <g className="sun-ride ambient" style={{ offsetPath: `path("${SUN_PATH}")` }}>
        <circle r="24" fill="#ffc42e" opacity="0.25" />
        <circle r="11" fill="#ffd569" />
      </g>
    </svg>
    <figcaption className="flex flex-wrap gap-x-6 gap-y-1 text-white/80">
      <span className="flex items-center gap-2"><span className="w-5 h-1 rounded-full bg-solar" aria-hidden="true" />{t('Solar through the day')}</span>
      <span className="flex items-center gap-2"><span className="w-5 border-t-3 border-dotted border-[#5cb8f2]" aria-hidden="true" />{t('What a home uses')}</span>
    </figcaption>
  </figure>
);

const tileTitle = 'text-2xl sm:text-3xl font-bold tracking-tight text-balance';

export const About = () => (
  <Section id="about" aria-labelledby="about-heading" tone="light" sheet>
    <div className="wrap">
      <SectionHeading id="about-heading" title={t('Solar planned around how you use power')} className="mb-8 md:mb-12">
        {t('SunSpark Solar Solution supplies and installs solar systems in Dera Ismail Khan (DIK), Islamabad and other parts of Pakistan, from a single rooftop to a working farm.')}
      </SectionHeading>

      <div className="spots grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-12">
        <figure className="spot group md:row-span-2 lg:col-span-5 relative min-h-[34rem] rounded-[2rem] overflow-hidden bg-navy-900">
          <ImageReveal className="absolute inset-0">
            <img
              src="/team/ceo-banner.webp" srcSet="/team/ceo-banner-480.webp 480w, /team/ceo-banner.webp 768w" sizes="(max-width: 767px) 50vw, 33vw" width="768" height="1280" loading="lazy"
              alt={t('{name}, CEO of SunSpark, standing beside the company banner', { name: t(TEAM[0].name) })}
              className="w-full h-full object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
            />
          </ImageReveal>
          <figcaption className="absolute inset-x-0 bottom-0 p-6 sm:p-8 pt-28 bg-linear-to-t from-navy-950 via-navy-950/85 to-transparent text-white">
            <span className="block font-display text-3xl font-bold">{t(TEAM[0].name)}</span>
            <span className="block mt-1 text-lg text-white/85">{t(TEAM[0].role)}</span>
          </figcaption>
        </figure>

        <Reveal depth className="lg:col-span-7">
          <div className="answer spot on-navy h-full rounded-[2rem] p-6 sm:p-9 flex flex-col text-white">
            <h3 className={tileTitle}>{t('Sized from real numbers')}</h3>
            <p className="mt-3 text-lg text-white/80 leading-relaxed max-w-lg">{t('We start with your bill, your appliances or motor, and the space you have.')}</p>
            <SolarDay />
          </div>
        </Reveal>

        <Reveal depth delay={0.08} className="lg:col-span-3">
          <a href="#projects" className="spot group relative block h-full min-h-72 rounded-[2rem] overflow-hidden bg-navy-900 text-white">
            <img
              src="/projects/photos/2b.webp" width="540" height="384" loading="lazy" alt={t('Technician wiring solar panels on a rooftop')}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.07]"
            />
            <span className="absolute inset-x-0 bottom-0 p-6 pt-20 bg-linear-to-t from-navy-950 to-transparent text-xl font-bold flex items-center justify-between gap-3">
              {t('See our work')} <ArrowRight className="w-5 h-5 text-solar transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
            </span>
          </a>
        </Reveal>

        <Reveal depth delay={0.16} className="lg:col-span-4 max-lg:md:col-span-2">
          <div className="panel spot h-full rounded-[2rem] p-6 sm:p-8">
            <h3 className={`${tileTitle} text-on-surface`}>{t('People you can visit')}</h3>
            <ul className="mt-6 relative space-y-6">
              <span className="absolute start-5 top-8 bottom-10 border-s-2 border-dotted border-outline-variant" aria-hidden="true" />
              {OFFICES.map(({ label, address }) => (
                <li key={label} className="relative">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address}, Pakistan`)}`} target="_blank" rel="noopener noreferrer"
                    className="group/office flex gap-4"
                  >
                    <span className="w-10 h-10 shrink-0 rounded-full bg-solar text-navy-900 flex items-center justify-center transition-transform duration-300 group-hover/office:scale-110"><MapPin className="w-5 h-5" aria-hidden="true" /></span>
                    <span>
                      <span className="flex items-center gap-1 font-bold text-on-surface">{t(label)} <ArrowUpRight className="w-4 h-4 text-primary" aria-hidden="true" /></span>
                      <span className="block text-on-surface-variant">{t(address)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  </Section>
);

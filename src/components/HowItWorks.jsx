import React, { useState } from 'react';
import { motion } from 'motion/react';
import { EASE, useMediaQuery } from '../lib/motion';
import { t } from '../lib/i18n';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const TYPES = {
  grid: {
    label: 'Grid-tied',
    parts: ['panel', 'inverter', 'home', 'grid'],
    text: 'Solar powers your load first and the grid covers the rest. There is no battery, so a standard grid-tied system switches off in a power cut.',
    suits: 'Places with few power cuts and high daytime use.',
  },
  hybrid: {
    label: 'Hybrid',
    parts: ['panel', 'inverter', 'home', 'grid', 'battery'],
    text: 'Solar, battery and grid work together. Spare energy charges the battery, which can keep chosen loads running in a power cut.',
    suits: 'Homes and shops that face load shedding.',
  },
  offgrid: {
    label: 'Off-grid',
    parts: ['panel', 'inverter', 'home', 'battery'],
    text: 'There is no grid connection. Panels and batteries have to cover everything, day and night, so correct sizing matters most here.',
    suits: 'Remote sites without a reliable connection.',
  },
};

const PARTS = {
  panel: { name: 'Solar panels', note: 'Turn sunlight into DC power' },
  inverter: { name: 'Inverter', note: 'Converts DC into usable AC' },
  home: { name: 'Your load', note: 'Lights, fans, motors, machines' },
  battery: { name: 'Battery', note: 'Stores energy for later' },
  grid: { name: 'Grid', note: 'Covers any shortfall' },
};

// Two drawings of the same system, in viewBox units. Every line starts at its energy source.
const LAYOUTS = {
  wide: {
    box: [1000, 600],
    size: 190,
    at: { panel: [130, 150], inverter: [500, 150], home: [870, 150], battery: [235, 455], grid: [765, 455] },
    lines: {
      panel: 'M215 150 H425',
      home: 'M575 150 H780',
      battery: 'M475 305 V430 Q475 455 450 455 H330',
      grid: 'M690 455 H550 Q525 455 525 430 V305',
    },
  },
  tall: {
    box: [360, 640],
    size: 112,
    at: { panel: [180, 62], inverter: [180, 290], home: [180, 520], battery: [58, 410], grid: [302, 410] },
    lines: {
      panel: 'M180 170 V240',
      home: 'M180 398 V466',
      battery: 'M130 290 H78 Q58 290 58 310 V360',
      grid: 'M302 350 V310 Q302 290 282 290 H230',
    },
  },
};

export const HowItWorks = () => {
  const [type, setType] = useState('hybrid');
  const layout = useMediaQuery('(min-width: 48rem)') ? LAYOUTS.wide : LAYOUTS.tall;
  const [width, height] = layout.box;
  const active = TYPES[type];
  const has = (part) => active.parts.includes(part);

  return (
    <Section id="how-it-works" aria-labelledby="how-heading" tone="navy">
      <div className="relative wrap">
        <SectionHeading id="how-heading" title={t('Where the power goes')} onNavy>
          {t('Every system starts the same way: sunlight, panels, inverter, load. What changes is the backup.')}
        </SectionHeading>

        <div className="mt-8 md:mt-12 grid lg:grid-cols-[19rem_1fr] gap-8 lg:gap-14 items-center">
          <Reveal>
            <div role="group" aria-label={t('System type')} className="grid grid-cols-3 lg:grid-cols-1 gap-2 p-1.5 rounded-2xl bg-navy-950/60">
              {Object.entries(TYPES).map(([key, { label }]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={type === key}
                  onClick={() => setType(key)}
                  className={`relative min-h-12 px-3 lg:px-5 rounded-xl font-bold lg:text-lg lg:text-start transition-colors duration-300 ${
                    type === key ? 'text-navy-900' : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  {type === key && <motion.span layoutId="system-type" className="absolute inset-0 rounded-xl bg-solar" transition={{ duration: 0.45, ease: EASE }} />}
                  <span className="relative">{t(label)}</span>
                </button>
              ))}
            </div>
            <div aria-live="polite" className="mt-6 lg:min-h-64">
              <p className="text-lg leading-relaxed text-white/85">{t(active.text)}</p>
              <p className="mt-4 text-white/85"><strong className="text-solar">{t('Suits:')}</strong> {t(active.suits)}</p>
            </div>
          </Reveal>

          <div
            className="relative w-full max-w-md md:max-w-none mx-auto"
            style={{ aspectRatio: `${width} / ${height}` }}
          >
            <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 w-full h-full" fill="none" strokeLinecap="round" aria-hidden="true">
              {Object.entries(layout.lines).map(([part, d]) => (
                <g key={part} className={`transition-opacity duration-500 ${has(part) ? 'opacity-100' : 'opacity-0'}`}>
                  <path d={d} stroke="#35c27a" strokeOpacity="0.35" strokeWidth={width > 500 ? 5 : 3} />
                  <path d={d} stroke="#b9ffd6" strokeWidth={width > 500 ? 7 : 5} className="flow-line ambient" />
                </g>
              ))}
            </svg>
            <ul>
              {Object.entries(PARTS).map(([part, { name, note }]) => {
                const [x, y] = layout.at[part];
                return (
                  <li
                    key={part}
                    aria-hidden={!has(part)}
                    className={`absolute -translate-x-1/2 flex flex-col items-center text-center transition-[opacity,scale] duration-500 ${has(part) ? 'opacity-100' : 'opacity-0 scale-90'}`}
                    style={{
                      left: `${(x / width) * 100}%`,
                      top: `${((y - layout.size / 2) / height) * 100}%`,
                      width: `${((layout.size + 30) / width) * 100}%`,
                    }}
                  >
                    <img src={`/system/${part}.webp`} alt="" width="420" height="420" loading="lazy" style={{ width: `${(layout.size / (layout.size + 30)) * 100}%` }} />
                    <span className="font-bold text-sm sm:text-base lg:text-lg leading-tight">{t(name)}</span>
                    <span className="hidden xl:block text-sm text-white/75 leading-snug mt-0.5">{t(note)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
};

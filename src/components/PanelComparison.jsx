import React from 'react';
import { ArrowUpRight, FileDown } from 'lucide-react';
import { INVERTER_BRANDS, PANEL_SPECS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { Reveal } from './ui/Reveal';

const external = { target: '_blank', rel: 'noopener noreferrer' };

/** Keeps "575–600" in that order inside right-to-left text. */
const ltr = (text) => `\u2066${text}\u2069`;

/** The four panel brands side by side. Every card has the same rows in the same order. */
export const PanelComparison = () => (
  <div className="mt-14 md:mt-20">
    <Reveal className="max-w-3xl">
      <h3 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-on-surface">{t('Compare the panel brands')}</h3>
      <p className="mt-3 text-lg text-on-surface-variant leading-relaxed">{t('One full-size series from each brand, using the figures in its own datasheet. The model we offer you may differ, so check it on your quote.')}</p>
    </Reveal>
    <ul className="spots mt-6 md:mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {PANEL_SPECS.map(({ brand, series, watts, efficiency, twoSided, size, weight, url }, i) => (
        <li key={brand}>
          <Reveal depth delay={i * 0.07} className="h-full">
            <div className="panel spot h-full rounded-3xl p-5 sm:p-6 flex flex-col">
              <h4 className="text-2xl font-bold text-on-surface">{brand}</h4>
              <p dir="ltr" className="rtl:text-end text-on-surface-variant sm:min-h-12">{series}</p>
              <dl className="mt-4 divide-y divide-surface-container-high border-y border-surface-container-high">
                {[
                  [t('Power'), t('{n} W', { n: ltr(watts) })],
                  [t('Top efficiency'), efficiency],
                  [t('Uses light from behind'), twoSided ? t('Yes') : t('No')],
                  [t('Size'), t('{n} mm', { n: ltr(size) })],
                  [t('Weight'), t('{n} kg', { n: weight })],
                ].map(([term, value]) => (
                  <div key={term} className="flex justify-between gap-3 py-2.5">
                    <dt className="text-on-surface-variant">{term}</dt>
                    <dd className="font-bold text-on-surface text-end">{value}</dd>
                  </div>
                ))}
              </dl>
              <a href={url} {...external} aria-label={t('{brand} datasheet (PDF)', { brand })} className="mt-auto pt-4 self-start inline-flex items-center gap-2 min-h-11 font-bold text-primary underline underline-offset-4">
                <FileDown className="w-5 h-5" aria-hidden="true" /> {t('Datasheet (PDF)')}
              </a>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
    <Reveal className="mt-5 text-lg text-on-surface-variant">
      {t('Looking for an inverter datasheet?')}{' '}
      <a href={whatsappLink(t('Hi! Please send me the datasheet for the {brands} inverter.', { brands: INVERTER_BRANDS.join(' / ') }))} {...external} className="inline-flex items-center gap-1 py-2 font-bold text-primary underline underline-offset-4">
        {t('Ask us on WhatsApp')} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </a>
    </Reveal>
  </div>
);

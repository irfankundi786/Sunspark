import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { INVERTER_BRANDS, OTHER_PRODUCTS, PANEL_BRANDS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { PanelComparison } from './PanelComparison';
import { Reveal, Section, SectionHeading, Tilt } from './ui/Reveal';

// `image` holds the real product photos supplied by SunSpark
const FEATURED = [
  {
    title: 'Solar panels',
    image: { src: '/products/panel.webp', width: 400, height: 804, alt: 'Photo of a full-size solar panel with dark blue cells', className: 'panel-photo' },
    text: 'The part that earns. We match the panel to your roof, your shade and your budget.',
    tags: PANEL_BRANDS,
    ask: "Hi! Please share today's solar panel prices and available brands.",
  },
  {
    title: 'Inverters',
    image: { src: '/products/inverter.webp', width: 360, height: 458, alt: 'Photo of a white wall-mounted iTel hybrid inverter' },
    text: 'The brain of the system, in 4 kW and 6 kW.',
    tags: INVERTER_BRANDS,
    ask: "Hi! Please share today's price for iTel and RayBit inverters (4 kW and 6 kW).",
  },
  {
    title: 'Lithium batteries',
    image: { src: '/products/battery.webp', width: 492, height: 440, alt: 'Photo of a white iTel ESS battery marked 25.6V 100Ah' },
    text: 'Daylight, saved for the evening and for load shedding.',
    tags: [],
    ask: "Hi! Please share today's lithium battery prices and available sizes.",
  },
];
const PARTS = OTHER_PRODUCTS.filter(({ name }) => name !== 'Lithium batteries');

const ProductCard = ({ title, image: { className = '', ...image }, text, tags, ask }) => (
  <Tilt className="rounded-[2rem]">
    <article className="on-navy spot group relative h-full flex flex-col rounded-[2rem] overflow-hidden bg-linear-to-b from-navy-700 to-navy-950 dark:from-[#2a4d7d] dark:to-[#1a3660] text-white ring-1 ring-white/10">
      <div className="product-stage h-72 sm:h-80 p-7 flex items-center justify-center">
        <img {...image} alt={t(image.alt)} loading="lazy" className={`max-h-full w-auto max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105 ${className}`} />
      </div>
      <div className="flex-1 flex flex-col p-6 sm:p-8">
        <h3 className="text-3xl font-extrabold tracking-tight">{t(title)}</h3>
        <p className="mt-2 text-lg text-white/80 leading-relaxed">{t(text)}</p>
        {tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={t('Brands')}>
            {tags.map((tag) => <li key={tag} className="px-3.5 py-1.5 rounded-full bg-white/10 font-semibold">{tag}</li>)}
          </ul>
        )}
        <a href={whatsappLink(t(ask))} target="_blank" rel="noopener noreferrer" aria-label={t("Ask for today's price: {name}", { name: t(title) })} className="mt-auto pt-6 self-start inline-flex items-center gap-1.5 min-h-11 font-bold text-solar underline underline-offset-4">
          {t("Ask for today's price")} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
      <span className="glare" />
    </article>
  </Tilt>
);

export const Products = () => (
  <Section id="products" aria-labelledby="products-heading" sheet>
    <div className="wrap">
      <SectionHeading id="products-heading" title={t('Hardware worth putting on your roof')} className="mb-8 md:mb-12">
        {t('Solar panels, inverters, lithium batteries and accessories. Models and prices change often, so we confirm both when you ask.')}
      </SectionHeading>

      <ul className="spots grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
        {FEATURED.map((product, i) => (
          <li key={product.title} className="md:max-lg:last:col-span-2">
            <Reveal depth delay={i * 0.1} className="h-full"><ProductCard {...product} /></Reveal>
          </li>
        ))}
      </ul>

      <ul className="spots mt-5 lg:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
        {PARTS.map(({ name, image, text }, i) => (
          <li key={name}>
            <Reveal depth delay={i * 0.07} className="h-full">
              <div className="panel spot group h-full rounded-3xl overflow-hidden">
                <div className="product-stage p-4 overflow-hidden">
                  <img src={image} alt="" width="512" height="512" loading="lazy" className="w-full h-32 sm:h-44 object-contain transition-transform duration-700 ease-out group-hover:scale-105" />
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-bold text-on-surface sm:text-lg leading-snug">{t(name)}</h3>
                  <p className="mt-1.5 text-sm sm:text-base text-on-surface-variant leading-relaxed">{t(text)}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>

      <PanelComparison />
    </div>
  </Section>
);

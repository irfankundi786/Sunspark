import React from 'react';
import { ArrowUpRight, PenLine, Quote, ThumbsUp } from 'lucide-react';
import { REVIEW_COUNT, REVIEWS, REVIEWS_CHECKED, REVIEWS_URL } from '../data/site';
import { t } from '../lib/i18n';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const external = { target: '_blank', rel: 'noopener noreferrer' };

/** Reviews stay in the words and language they were written in, on the Urdu page too. */
const Review = ({ review: { name, date, text }, featured }) => (
  <figure className={`spot h-full rounded-[2rem] flex flex-col ${featured ? 'answer on-navy text-white p-7 sm:p-10' : 'panel p-6 sm:p-7'}`}>
    {featured && <Quote className="w-10 h-10 mb-5 text-solar fill-solar" aria-hidden="true" />}
    <blockquote lang="en" dir="ltr" className={`leading-relaxed ${featured ? 'text-xl sm:text-2xl font-medium' : 'text-lg text-on-surface'}`}>{text}</blockquote>
    <figcaption className="mt-auto pt-6 flex items-center gap-3.5">
      <span className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-bold text-lg ${featured ? 'bg-solar text-navy-900' : 'bg-primary text-on-primary'}`} aria-hidden="true">{name.replace('Engr ', '')[0]}</span>
      <span>
        <span lang="en" className={`block font-bold ${featured ? '' : 'text-on-surface'}`}>{name}</span>
        <span className={featured ? 'text-white/75' : 'text-on-surface-variant'}>{t(date)}</span>
      </span>
    </figcaption>
  </figure>
);

export const Reviews = () => {
  const [first, ...others] = REVIEWS;
  return (
    <Section id="reviews" aria-labelledby="reviews-heading" tone="light" sheet>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 mb-8 md:mb-12">
          <SectionHeading id="reviews-heading" title={t('What people say about us')}>
            {t('Recommendations left on our Facebook page, exactly as they were written.')}
          </SectionHeading>
          <Reveal delay={0.1} className="flex items-center gap-4">
            <span className="w-14 h-14 shrink-0 rounded-2xl bg-solar text-navy-900 flex items-center justify-center"><ThumbsUp className="w-7 h-7" aria-hidden="true" /></span>
            <p>
              <span className="block font-display text-3xl font-extrabold text-on-surface">{t('100% recommend')}</span>
              <span className="text-on-surface-variant">{t('{count} reviews on Facebook, {date}', { count: REVIEW_COUNT, date: t(REVIEWS_CHECKED) })}</span>
            </p>
          </Reveal>
        </div>

        <ul className="spots grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
          <li className="md:col-span-2 lg:row-span-2"><Reveal depth className="h-full"><Review review={first} featured /></Reveal></li>
          {others.map((review, i) => (
            <li key={review.name}><Reveal depth delay={0.07 * (i + 1)} className="h-full"><Review review={review} /></Reveal></li>
          ))}
        </ul>

        <Reveal className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={REVIEWS_URL} {...external} className="btn-solar px-7 py-4"><PenLine className="w-5 h-5" aria-hidden="true" /> {t('Write a review')}</a>
          <a href={REVIEWS_URL} {...external} className="inline-flex items-center gap-1.5 min-h-11 font-bold text-primary underline underline-offset-4">
            {t('Read them all on Facebook')} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </Section>
  );
};

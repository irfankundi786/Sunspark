import React, { useEffect, useState } from 'react';
import { SiFacebook } from '@icons-pack/react-simple-icons';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from './ui/Logo';
import { EMAIL, OFFICES, PHONES, SOCIAL, SOLUTIONS } from '../data/site';
import { SOLAR_WALLET_URL } from '../lib/contact';
import { isUrdu, t } from '../lib/i18n';
import { otherLanguageLink, sectionLink } from '../lib/page';

const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.64V21h-4V9.75Z" />
  </svg>
);
const ICONS = { Facebook: SiFacebook, LinkedIn: LinkedinIcon };

const EXPLORE = [
  ['About', '#about'], ['How solar works', '#how-it-works'], ['Products', '#products'],
  ['Projects', '#projects'], ['Reviews', '#reviews'], ['Solar calculators', '#calculator'],
  ['Net metering guide', '#net-metering'], ['FAQ', '#faq'],
];
const linkClass = 'link-grow inline-block min-w-11 py-2.5 lg:py-1.5 hover:text-solar transition-colors';
const external = { target: '_blank', rel: 'noopener noreferrer' };

/** Starts from the build year in the pre-built HTML, then uses today's. */
const Year = () => {
  const [year, setYear] = useState(__BUILD_YEAR__);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return year;
};

const Column = ({ title, className = '', children }) => (
  <div className={className}>
    <h2 className="text-lg font-bold text-white leading-none mb-4 lg:mb-5">{title}</h2>
    {children}
  </div>
);

/** One contact line. Icons share a fixed column, so all the text starts at the same place. */
const ContactRow = ({ icon: Icon, children }) => (
  <li className="grid grid-cols-[1.25rem_1fr] gap-x-3.5">
    <Icon className="w-5 h-5 mt-3 lg:mt-2 text-solar" aria-hidden="true" />
    <div>{children}</div>
  </li>
);

export const Footer = ({ onEnquire }) => (
  <footer className="on-navy relative bg-navy-950 border-t border-white/10 text-white/80">
    <div className="wrap pt-12 lg:pt-16 pb-24 sm:pb-8">
      <div className="grid grid-cols-2 lg:grid-cols-[1.25fr_1.15fr_0.8fr_1.2fr] gap-x-6 gap-y-10 lg:gap-x-12 xl:gap-x-16 items-start">
        <div className="max-lg:col-span-2">
          <a href={sectionLink('#home')} aria-label={t('SunSpark Solar Solution, back to top')} className="inline-block text-white"><Logo large /></a>
          <p className="mt-5 max-w-xs leading-relaxed">{t('Solar for homes, businesses, tube-wells and chakis in Dera Ismail Khan and Islamabad.')}</p>
          <ul className="mt-6 flex gap-3">
            {SOCIAL.map(({ label, href }) => {
              const Icon = ICONS[label];
              return (
                <li key={label}>
                  <a href={href} {...external} aria-label={t('SunSpark on {name}', { name: label })} className="w-11 h-11 rounded-full border border-white/20 text-white hover:bg-solar hover:border-solar hover:text-navy-900 transition-colors flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <Column title={t('Solutions')} className="lg:pt-3">
          <ul>{SOLUTIONS.map(({ name }) => <li key={name}><a href="#contact" onClick={() => onEnquire(name)} className={linkClass}>{t(name)}</a></li>)}</ul>
        </Column>

        <Column title={t('Explore')} className="lg:pt-3">
          <ul>{EXPLORE.map(([label, href]) => <li key={href}><a href={sectionLink(href)} className={linkClass}>{t(label)}</a></li>)}</ul>
        </Column>

        <Column title={t('Contact')} className="max-lg:col-span-2 lg:pt-3">
          <ul className="max-lg:grid sm:max-lg:grid-cols-2 gap-x-6">
            {PHONES.map(({ label, href }) => <ContactRow key={href} icon={Phone}><a href={href} className={linkClass}><bdi dir="ltr">{label}</bdi></a></ContactRow>)}
            <ContactRow icon={Mail}><a href={`mailto:${EMAIL}`} className={`${linkClass} break-all`}>{EMAIL}</a></ContactRow>
            {OFFICES.map(({ label, address }) => (
              <ContactRow key={label} icon={MapPin}>
                <p className="py-2.5 lg:py-1.5"><span className="block font-semibold text-white">{t(label)}</span>{t(address)}</p>
              </ContactRow>
            ))}
          </ul>
        </Column>
      </div>

      <div className="mt-10 lg:mt-12 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-x-8 gap-y-1 sm:pr-20 min-[100rem]:pr-0">
        <p className="text-sm"><bdi dir="ltr">© <Year /> SunSpark Solar Solution</bdi></p>
        <a href={otherLanguageLink()} lang={isUrdu() ? 'en' : 'ur'} className={`${linkClass} self-start font-semibold text-white`}>{isUrdu() ? 'English' : 'اردو'}</a>
        <a href={SOLAR_WALLET_URL} {...external} className={`${linkClass} self-start inline-flex! items-center gap-1.5 font-semibold text-white`}>
          {t('Solar Wallet (Energy Only)')} <ArrowUpRight className="w-4 h-4 text-solar" aria-hidden="true" />
        </a>
      </div>
    </div>
  </footer>
);

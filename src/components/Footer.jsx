import React from 'react';
import { SiFacebook } from '@icons-pack/react-simple-icons';
import { Logo } from './ui/Logo';
import { EMAIL, OFFICES, PHONES, SOCIAL, SOLUTIONS } from '../data/site';
import { SOLAR_WALLET_URL } from '../lib/contact';

const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.64V21h-4V9.75Z" />
  </svg>
);
const ICONS = { Facebook: SiFacebook, LinkedIn: LinkedinIcon };

const EXPLORE = [
  ['About', '#about'], ['How solar works', '#how-it-works'], ['Products', '#products'],
  ['Projects', '#projects'], ['Solar calculators', '#calculator'], ['FAQ', '#faq'],
];
const linkClass = 'link-grow inline-block min-w-11 py-2.5 lg:py-1.5 hover:text-solar transition-colors';

export const Footer = ({ onEnquire }) => (
  <footer className="on-navy relative bg-navy-950 border-t border-white/10 text-white/80">
    <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-16 pb-28 sm:pb-12">
      <div className="grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1.3fr_1fr_1.4fr] gap-10 lg:gap-12">
        <div>
          <a href="#home" className="inline-block text-white">
            <Logo large />
          </a>
          <p className="mt-4 max-w-xs leading-relaxed">Solar for homes, businesses, tube-wells and chakis.</p>
          <div className="mt-6 flex gap-3">
            {SOCIAL.map(({ label, href }) => {
              const Icon = ICONS[label];
              return (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`SunSpark on ${label}`}
                  className="w-12 h-12 rounded-full bg-white/10 text-white hover:bg-solar hover:text-navy-900 transition-colors flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
          </div>
        </div>
        <nav aria-label="Solutions">
          <h2 className="font-bold text-white mb-3">Solutions</h2>
          <ul>{SOLUTIONS.map(({ name }) => <li key={name}><a href="#contact" onClick={() => onEnquire(name)} className={linkClass}>{name}</a></li>)}</ul>
        </nav>
        <nav aria-label="Explore">
          <h2 className="font-bold text-white mb-3">Explore</h2>
          <ul>
            {EXPLORE.map(([label, href]) => <li key={href}><a href={href} className={linkClass}>{label}</a></li>)}
            <li><a href={SOLAR_WALLET_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>Solar Wallet (Energy Only)</a></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-bold text-white mb-3">Contact</h2>
          <ul>
            {PHONES.map(({ label, href }) => <li key={href}><a href={href} className={linkClass}>{label}</a></li>)}
            <li><a href={`mailto:${EMAIL}`} className={`${linkClass} break-all`}>{EMAIL}</a></li>
          </ul>
          {OFFICES.map(({ label, address }) => <p key={label} className="mt-3"><span className="text-white">{label}</span><br />{address}</p>)}
        </div>
      </div>
      <p className="mt-14 pt-6 border-t border-white/15 text-sm">© {new Date().getFullYear()} SunSpark Solar Solution</p>
    </div>
  </footer>
);

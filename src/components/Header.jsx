import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Moon, Phone, Sun } from 'lucide-react';
import { Logo } from './ui/Logo';
import { QUOTE_LINK, SOLAR_WALLET_URL } from '../lib/contact';
import { PHONES } from '../data/site';
import { EASE } from '../lib/motion';

const NAV_LINKS = [
  'Home', 'About', 'Services', 'Products', 'Projects', 'FAQ', 'Contact',
].map((label) => ({ label, id: label.toLowerCase(), href: `#${label.toLowerCase()}` }));

const externalProps = { target: '_blank', rel: 'noopener noreferrer' };

/** The section crossing the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState('home');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -54% 0px' }
    );
    // Every section reports in, so sections without a menu link highlight nothing
    document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return active;
}

function useScrolled() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return scrolled;
}

const DesktopNav = ({ active }) => {
  const [hovered, setHovered] = useState(null);
  return (
    <nav aria-label="Main" className="hidden xl:flex items-center gap-1" onPointerLeave={() => setHovered(null)}>
      {NAV_LINKS.map(({ label, id, href }) => {
        const isActive = id === active;
        return (
          <a
            key={label}
            href={href}
            aria-current={isActive ? 'true' : undefined}
            onPointerEnter={() => setHovered(label)}
            onFocus={() => setHovered(label)}
            onBlur={() => setHovered(null)}
            className={`relative px-3.5 2xl:px-4 py-2.5 text-base font-medium tracking-[-0.01em] whitespace-nowrap transition-colors duration-300 ${
              isActive || hovered === label ? 'text-white' : 'text-white/85'
            }`}
          >
            {/* One soft highlight glides between links */}
            {hovered === label && (
              <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-xl bg-white/10" transition={{ duration: 0.35, ease: EASE }} />
            )}
            {isActive && (
              <motion.span
                layoutId="nav-active"
                className="absolute left-1/2 -ml-2.5 w-5 bottom-0.5 h-[3px] rounded-full bg-solar shadow-[0_0_10px_1px_rgb(255_196_46/0.55)]"
                transition={{ duration: 0.45, ease: EASE }}
              />
            )}
            <span className="relative">{label}</span>
          </a>
        );
      })}
    </nav>
  );
};

/** Separate site, so it sits apart from the page links. */
const WalletLink = () => (
  <a href={SOLAR_WALLET_URL} {...externalProps} className="group hidden xl:flex items-center gap-2 pl-5 mr-2 border-l border-white/20 leading-tight">
    <span>
      <span className="block text-base font-semibold whitespace-nowrap">Solar Wallet</span>
      <span className="block text-[13px] text-white/75 whitespace-nowrap">(Energy Only)</span>
    </span>
    <ArrowUpRight className="w-4 h-4 text-solar transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
  </a>
);

/** Two bars that turn into a cross. */
const MenuIcon = ({ open }) => (
  <span className="relative block w-6 h-3" aria-hidden="true">
    <span className={`absolute left-0 h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${open ? 'top-[5px] rotate-45' : 'top-0'}`} />
    <span className={`absolute right-0 h-0.5 rounded-full bg-current transition-all duration-300 ${open ? 'top-[5px] w-6 -rotate-45' : 'top-2.5 w-4'}`} />
  </span>
);

const listMotion = { open: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } } };
const itemMotion = {
  closed: { opacity: 0, x: 28 },
  open: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
};

export const Header = ({ darkMode, onToggleTheme }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const scrolled = useScrolled();
  const active = useActiveSection();
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  // While open: lock the page behind, and close on Escape or when the desktop nav takes over
  useEffect(() => {
    if (!isMenuOpen) return;
    const desktop = window.matchMedia('(min-width: 80rem)');
    const close = () => setIsMenuOpen(false);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        close();
        menuButtonRef.current?.focus();
      }
      // Keep Tab inside the header while the menu covers the page
      if (e.key === 'Tab') {
        const items = [...headerRef.current.querySelectorAll('a, button')].filter((el) => el.offsetParent);
        const [first, last] = [items[0], items[items.length - 1]];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', close);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', close);
    };
  }, [isMenuOpen]);

  const solid = scrolled || isMenuOpen;

  return (
    <header ref={headerRef} className={`on-navy sticky top-0 w-full text-white ${isMenuOpen ? 'z-[110]' : 'z-50'}`}>
      {/* A floating glass bar over the hero cross-fades into a solid full-width bar.
          Only opacity and transform animate, so nothing on the page moves. */}
      <div aria-hidden="true" className={`absolute inset-x-0 top-2 h-16 px-1.5 sm:px-3 max-w-[78.5rem] 2xl:max-w-[90.5rem] mx-auto transition-opacity duration-500 ${solid ? 'opacity-0' : 'opacity-100'}`}>
        <div className="h-full rounded-2xl border border-white/15 bg-white/8 backdrop-blur-md shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_16px_40px_-20px_rgb(0_0_0/0.6)]" />
      </div>
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-18 bg-navy-950 border-b border-white/12 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.6)] transition-[opacity,translate] duration-500 ease-out ${solid ? 'opacity-100' : 'opacity-0 -translate-y-2'}`}
      />
      <div className={`relative z-10 flex justify-between items-center gap-3 px-4 sm:px-8 h-20 max-w-7xl 2xl:max-w-[92rem] mx-auto transition-transform duration-500 ease-out ${solid ? '-translate-y-1' : ''}`}>
        <a href="#home" className="shrink-0 transition-transform duration-500 ease-out hover:scale-[1.03]" onClick={() => setIsMenuOpen(false)}>
          <Logo />
        </a>

        <DesktopNav active={active} />

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <WalletLink />
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Dark mode"
            aria-pressed={darkMode}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={String(darkMode)} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 60, opacity: 0 }} transition={{ duration: 0.18 }}>
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <a href={QUOTE_LINK} {...externalProps} className="btn-solar max-sm:hidden! px-5 min-h-11">Get a Quote</a>

          <a href={PHONES[0].href} aria-label={`Call ${PHONES[0].label}`} className="sm:hidden max-[21.9rem]:hidden w-11 h-11 flex items-center justify-center rounded-full bg-solar text-navy-900">
            <Phone className="w-5 h-5" aria-hidden="true" />
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="xl:hidden w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <MenuIcon open={isMenuOpen} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="xl:hidden absolute inset-x-0 top-0 h-dvh pt-20 overflow-y-auto hero-sky"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <motion.ul variants={listMotion} initial="closed" animate="open" className="min-h-full flex flex-col px-5 sm:px-10 pt-4 pb-8">
              {NAV_LINKS.map(({ label, id, href }) => (
                <motion.li key={label} variants={itemMotion}>
                  <a
                    href={href}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={id === active ? 'true' : undefined}
                    className={`flex items-center justify-between min-h-14 font-display font-bold text-[1.7rem] border-b border-white/12 transition-colors ${id === active ? 'text-solar' : 'text-white hover:text-solar'}`}
                  >
                    {label}
                    {id === active && <span className="w-2 h-2 rounded-full bg-solar" aria-hidden="true" />}
                  </a>
                </motion.li>
              ))}
              <motion.li variants={itemMotion}>
                <a href={SOLAR_WALLET_URL} {...externalProps} onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between min-h-14 text-lg font-semibold hover:text-solar transition-colors">
                  Solar Wallet (Energy Only) <ArrowUpRight className="w-5 h-5 text-solar" aria-hidden="true" />
                </a>
              </motion.li>
              <motion.li variants={itemMotion} className="mt-auto pt-6 grid min-[26rem]:grid-cols-2 gap-3">
                <a href={PHONES[0].href} className="btn-glass min-h-14 text-lg">
                  <Phone className="w-5 h-5" aria-hidden="true" /> {PHONES[0].label}
                </a>
                <a href={QUOTE_LINK} {...externalProps} onClick={() => setIsMenuOpen(false)} className="btn-solar w-full min-h-14 text-lg">
                  Get a Quote
                </a>
              </motion.li>
            </motion.ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

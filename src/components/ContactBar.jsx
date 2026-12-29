import React, { useEffect, useState } from 'react';
import { FileText, MessageCircle, Phone } from 'lucide-react';
import { PHONES } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';

const item = 'grow min-h-12 rounded-xl flex items-center justify-center gap-1.5 px-2.5 font-bold whitespace-nowrap max-[21.9rem]:[&_svg]:hidden';

/**
 * Phones only: call, WhatsApp and quote stay within reach of the thumb. Hidden over the hero and
 * the contact section, which have their own buttons. The `has-bar` class lifts the other floating buttons.
 */
export const ContactBar = () => {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const visible = new Set();
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => visible[isIntersecting ? 'add' : 'delete'](target));
      setShown(visible.size === 0);
    }, { rootMargin: '-30% 0px -20% 0px' });
    document.querySelectorAll('#home, #contact').forEach((section) => watcher.observe(section));
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('has-bar', shown);
    return () => document.documentElement.classList.remove('has-bar');
  }, [shown]);

  return (
    <nav
      data-place="phone_bar" aria-label={t('Quick contact')} inert={shown ? undefined : ''}
      className={`contact-bar on-navy md:hidden fixed inset-x-0 bottom-0 z-[60] flex gap-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-navy-900 border-t border-white/15 text-white transition-transform duration-300 ${shown ? '' : 'translate-y-full'}`}
    >
      <a href={PHONES[0].href} className={`${item} bg-white/12`}><Phone className="w-5 h-5 shrink-0 text-solar" aria-hidden="true" /> {t('Call')}</a>
      <a href={whatsappLink(t('Hi! I would like to know more about solar for my property.'))} target="_blank" rel="noopener noreferrer" className={`${item} bg-white/12`}><MessageCircle className="w-5 h-5 shrink-0 text-solar" aria-hidden="true" /> {t('WhatsApp')}</a>
      <a href="#contact" className={`${item} bg-solar text-navy-900`}><FileText className="w-5 h-5 shrink-0" aria-hidden="true" /> {t('Get quote')}</a>
    </nav>
  );
};

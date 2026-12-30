import { afterLoad } from './motion.js';

/**
 * Visitor statistics with Google Analytics. Does nothing until VITE_GA_ID is set.
 * Only the kind of button and the section it is in are sent, never what a visitor typed.
 */
const ID = import.meta.env.VITE_GA_ID;

export function track(event, details) {
  if (ID) window.gtag?.('event', event, details);
}

const KINDS = [
  ['whatsapp_click', 'a[href^="https://api.whatsapp.com/"]'],
  ['call_click', 'a[href^="tel:"]'],
  ['email_click', 'a[href^="mailto:"]'],
  ['solar_wallet_click', 'a[href^="https://sun-wallet."]'],
];

function onClick({ target }) {
  const kind = KINDS.find(([, selector]) => target.closest?.(selector));
  if (kind) track(kind[0], { place: target.closest('[data-place], section[id], header, footer')?.dataset.place || target.closest('section[id]')?.id || target.closest('header, footer')?.localName || 'other' });
}

export function startTracking() {
  if (!ID) return undefined;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // Google's script needs `arguments`, not an array
  window.gtag('js', new Date());
  window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  document.addEventListener('click', onClick, true);
  const cancel = afterLoad(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
    document.head.append(script);
  });
  return () => { cancel(); document.removeEventListener('click', onClick, true); };
}

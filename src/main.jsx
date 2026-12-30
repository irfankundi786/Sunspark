import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { setDictionary } from './lib/i18n';
import { setPage } from './lib/page';
import './index.css';

function start() {
  const root = document.getElementById('root');
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  );
  // The production build already contains the page as HTML (server/prerender.js); the dev server does not
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

setPage(window.location.pathname);

// The Urdu page lives at /ur/. Only its visitors download the Urdu text.
if (/^\/ur(\/|$)/.test(window.location.pathname)) {
  document.documentElement.lang = 'ur';
  document.documentElement.dir = 'rtl';
  import('./data/ur').then((module) => {
    setDictionary(module.default);
    start();
  });
} else {
  start();
}

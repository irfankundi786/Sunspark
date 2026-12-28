import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import ur from './data/ur';
import { missing, setDictionary } from './lib/i18n';

// Used only while building: see server/prerender.js
export function render(language) {
  setDictionary(language === 'ur' ? ur : null);
  missing.clear();
  return { html: renderToString(<StrictMode><App /></StrictMode>), missing: [...missing] };
}

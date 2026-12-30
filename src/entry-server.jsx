import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import ur from './data/ur';
import { missing, setDictionary, t } from './lib/i18n';
import { currentProject, projectTitle, setPage } from './lib/page';

// Used only while building: see server/prerender.js
export function render(language, pathname = '/') {
  setDictionary(language === 'ur' ? ur : null);
  setPage(pathname);
  missing.clear();
  const project = currentProject();
  const head = project && {
    title: `${projectTitle(project)} | ${t('SunSpark')}`,
    description: t('Photos and details of a SunSpark project: {title}. See the work and ask for a similar solar system.', { title: projectTitle(project) }),
  };
  return { html: renderToString(<StrictMode><App /></StrictMode>), head, missing: [...missing] };
}

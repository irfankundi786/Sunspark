import { PROJECTS } from '../data/site.js';
import { isUrdu, t } from './i18n.js';

// The site is one page plus a page for each project. Like the language, the page is set just before the first render.
let current = null;

/** Accepts /projects/<slug>/ and /ur/projects/<slug>/. Anything else is the main page. */
export function setPage(pathname) {
  const slug = pathname.match(/^(?:\/ur)?\/projects\/([\w-]+)\/?$/)?.[1];
  current = PROJECTS.find((project) => project.slug === slug) || null;
}
export const currentProject = () => current;

const root = (urdu) => (urdu ? '/ur/' : '/');
/** A link to a section of the main page, from any page. */
export const sectionLink = (hash) => (current ? root(isUrdu()) + hash : hash);
export const projectLink = ({ slug }, urdu = isUrdu()) => `${root(urdu)}projects/${slug}/`;
/** This same page in the other language. */
export const otherLanguageLink = () => (current ? projectLink(current, !isUrdu()) : root(!isUrdu()));

export const projectTitle = ({ capacity, title, city }) =>
  city ? t('{size} {type} in {city}', { size: t(capacity), type: t(title), city: t(city) }) : `${t(capacity)} ${t(title)}`;

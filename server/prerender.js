import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { PROJECTS } from '../src/data/site.js';

const SITE = 'https://sunspark-pk.vercel.app/';
const URDU_TITLE = 'ڈیرہ اسماعیل خان اور اسلام آباد میں سولر سسٹم کی تنصیب | سن سپارک';
const URDU_DESCRIPTION = 'سن سپارک سولر سلوشن: ڈیرہ اسماعیل خان اور اسلام آباد میں گھر، کاروبار، ٹیوب ویل اور چکی کے لیے سولر پینل، انورٹر، بیٹری اور تنصیب۔';

/** The head of the Urdu page: language, direction, titles, address and font. */
function urduHead(html) {
  const swaps = [
    ['<html lang="en">', '<html lang="ur" dir="rtl">'],
    [/<title>.*?<\/title>/, `<title>${URDU_TITLE}</title>`],
    [/(<meta name="description" content=")[^"]*/, `$1${URDU_DESCRIPTION}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${URDU_TITLE}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${URDU_DESCRIPTION}`],
    [`<link rel="canonical" href="${SITE}"`, `<link rel="canonical" href="${SITE}ur/"`],
    [`<meta property="og:url" content="${SITE}"`, `<meta property="og:url" content="${SITE}ur/"`],
    ['content="en_PK"', 'content="ur_PK"'],
    ['href="/fonts/outfit.woff2"', 'href="/fonts/nastaliq-urdu.woff2"'],
  ];
  return swaps.reduce((page, [from, to]) => {
    const next = page.replace(from, to);
    if (next === page) throw new Error(`prerender: ${from} not found in index.html`);
    return next;
  }, html);
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** A page without its city and story says too little to be worth a search result. */
const isComplete = ({ city, work }) => Boolean(city && work);

/** The head of a project page, made from the main page in the same language. */
function projectHead(html, { title, description }, project, base) {
  const own = `projects/${project.slug}/`;
  const url = `${SITE}${base}${own}`;
  const swaps = [
    [/<title>.*?<\/title>/, `<title>${escape(title)}</title>`],
    [/(<meta name="description" content=")[^"]*/, `$1${escape(description)}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${escape(title)}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${escape(description)}`],
    [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
    [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
    [/(hreflang="en" href=")[^"]*/, `$1${SITE}${own}`],
    [/(hreflang="ur" href=")[^"]*/, `$1${SITE}ur/${own}`],
    [/(hreflang="x-default" href=")[^"]*/, `$1${SITE}${own}`],
    [/\s*<link rel="preload" as="image"[^>]*>/, ''], // the main page's picture
    ...(isComplete(project) ? [] : [['</title>', '</title>\n    <meta name="robots" content="noindex, follow" />']]),
  ];
  return swaps.reduce((page, [from, to]) => {
    const next = page.replace(from, to);
    if (next === page) throw new Error(`prerender: ${from} not found for ${own}`);
    return next;
  }, html);
}

/**
 * Writes the finished page into dist/index.html, so visitors see it before any JavaScript
 * has loaded and search engines can read all of the text. The Urdu page goes to dist/ur/index.html,
 * and every project gets a page in both languages.
 */
export function prerender() {
  let config;
  return {
    name: 'sunspark-prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const dist = path.resolve(config.root, config.build.outDir);
      const temp = path.join(config.root, 'node_modules/.prerender');
      await build({
        root: config.root,
        configFile: false,
        logLevel: 'error',
        publicDir: false,
        define: config.define,
        esbuild: { jsx: 'automatic' },
        build: { ssr: 'src/entry-server.jsx', outDir: temp, emptyOutDir: true },
      });
      const { render } = await import(pathToFileURL(path.join(temp, 'entry-server.js')).href);
      const file = path.join(dist, 'index.html');
      const html = await readFile(file, 'utf8');
      const empty = '<div id="root"></div>';
      if (!html.includes(empty)) throw new Error('prerender: #root not found in index.html');
      const page = (language, template, project) => {
        const base = language === 'ur' ? 'ur/' : '';
        const { html: body, head, missing } = render(language, project ? `/${base}projects/${project.slug}/` : '/');
        if (missing.length) config.logger.warn(`No Urdu yet for:\n- ${missing.join('\n- ')}`);
        return (project ? projectHead(template, head, project, base) : template)
          .replace(empty, () => `<div id="root">${body}</div>`)
          // The page is already readable, so its picture and font go ahead of the script
          .replace('<script type="module" crossorigin', '<script type="module" crossorigin fetchpriority="low"');
      };
      await writeFile(file, page('en', html));
      await mkdir(path.join(dist, 'ur'), { recursive: true });
      await writeFile(path.join(dist, 'ur/index.html'), page('ur', urduHead(html)));
      for (const project of PROJECTS) {
        for (const [language, base, template] of [['en', '', html], ['ur', 'ur/', urduHead(html)]]) {
          const folder = path.join(dist, base, 'projects', project.slug);
          await mkdir(folder, { recursive: true });
          await writeFile(path.join(folder, 'index.html'), page(language, template, project));
        }
      }
      const listed = PROJECTS.filter(isComplete).flatMap(({ slug }) => ['', 'ur/'].map((base) => `  <url><loc>${SITE}${base}projects/${slug}/</loc></url>\n`));
      const sitemap = path.join(dist, 'sitemap.xml');
      await writeFile(sitemap, (await readFile(sitemap, 'utf8')).replace('</urlset>', `${listed.join('')}</urlset>`));
      await rm(temp, { recursive: true, force: true });
    },
  };
}

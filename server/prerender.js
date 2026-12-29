import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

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

/**
 * Writes the finished page into dist/index.html, so visitors see it before any JavaScript
 * has loaded and search engines can read all of the text. The Urdu page goes to dist/ur/index.html.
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
      const page = (language, template) => {
        const { html: body, missing } = render(language);
        if (missing.length) config.logger.warn(`No Urdu yet for:\n- ${missing.join('\n- ')}`);
        return template
          .replace(empty, () => `<div id="root">${body}</div>`)
          // The page is already readable, so its picture and font go ahead of the script
          .replace('<script type="module" crossorigin', '<script type="module" crossorigin fetchpriority="low"');
      };
      await writeFile(file, page('en', html));
      await mkdir(path.join(dist, 'ur'), { recursive: true });
      await writeFile(path.join(dist, 'ur/index.html'), page('ur', urduHead(html)));
      await rm(temp, { recursive: true, force: true });
    },
  };
}

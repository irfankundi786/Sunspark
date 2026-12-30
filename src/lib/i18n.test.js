import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as site from '../data/site.js';
import { BACKUP_LOADS, TARIFF } from '../data/tariff.js';
import ur from '../data/ur.js';

const SOURCE = new URL('../', import.meta.url);
const files = readdirSync(SOURCE, { recursive: true }).filter((file) => /\.jsx$|page\.js$/.test(file) && !/ui[\\/]|hero[\\/]kit/.test(file));
// Shown as they are in both languages
const SAME = new Set([...site.PANEL_BRANDS, ...site.INVERTER_BRANDS, 'Facebook', 'LinkedIn']);
// Built from lists the search below cannot read
const EXTRA = [
  'Home', 'About', 'Services', 'Products', 'Projects', 'FAQ', 'Contact', 'Reviews', 'How solar works', 'Solar calculators', 'Net metering guide',
  'Repair, maintenance or storage', '{name}: watts each', '{name}: hours a day',
];
const SKIP_KEYS = new Set(['slug', 'image', 'src', 'href', 'url', 'map', 'brand', 'series', 'watts', 'efficiency', 'size', 'weight']);

function collect(value, key, found) {
  if (typeof value === 'string') found.add(value);
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => SKIP_KEYS.has(k) || collect(v, k, found));
}

function wanted() {
  const found = new Set(EXTRA);
  const { PHONES, EMAIL, REVIEWS, REVIEWS_URL, ...data } = site;
  collect(data, '', found);
  found.add(TARIFF.checked);
  BACKUP_LOADS.forEach(({ name }) => found.add(name));
  REVIEWS.forEach(({ date }) => found.add(date));
  const literal = `('(?:[^'\\\\\\n]|\\\\.)*'|"(?:[^"\\\\\\n]|\\\\.)*")`;
  for (const file of files) {
    const code = readFileSync(new URL(file.replaceAll('\\', '/'), SOURCE), 'utf8');
    for (const [, text] of code.matchAll(new RegExp(`\\bt\\(${literal}`, 'g'))) found.add(Function(`return ${text}`)());
    // Text kept in lists at the top of a component and translated when it is drawn
    for (const [, text] of code.matchAll(new RegExp(`\\b(?:title|text|label|name|note|suits|ask|intro|alt): ${literal}`, 'g'))) found.add(Function(`return ${text}`)());
  }
  return [...found].filter((text) => text && !SAME.has(text));
}

test('every text on the site has an Urdu version', () => {
  assert.deepEqual(wanted().filter((text) => !(text in ur)), []);
});

test('Urdu keeps every {placeholder}', () => {
  const slots = (text) => (text.match(/\{\w+\}/g) || []).sort().join();
  for (const [english, urdu] of Object.entries(ur)) assert.equal(slots(urdu), slots(english), english);
});

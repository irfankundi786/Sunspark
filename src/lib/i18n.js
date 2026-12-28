// English is written in the components; Urdu is looked up from it in src/data/ur.js.
// Call t() while rendering, never at the top of a module: the language is set just before the first render.
let dictionary = null;
/** Strings asked for in Urdu that have no translation yet. The build prints them. */
export const missing = new Set();

export const setDictionary = (next) => { dictionary = next; };
export const isUrdu = () => dictionary !== null;

export function t(text, values) {
  if (dictionary && !(text in dictionary)) missing.add(text);
  const found = dictionary?.[text] ?? text;
  return values ? found.replace(/\{(\w+)\}/g, (_, key) => values[key]) : found;
}

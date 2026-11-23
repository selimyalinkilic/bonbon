export type Strings = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** Closest `lang` of an element, walking up through shadow roots. Falls back to `fallback`. */
export function closestLang(el: Element, fallback = 'tr'): string {
  let node: Node | null = el;
  while (node) {
    if (node instanceof Element) {
      const lang = node.getAttribute('lang');
      if (lang) return lang;
    }
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return fallback;
}

/** Look up `key` in `strings[lang]`, then `strings[base language]`, then `strings.tr`, then the key. */
export function translate(strings: Strings, lang: string, key: string): string {
  const base = lang.toLowerCase().split('-')[0] ?? '';
  return strings[lang]?.[key] ?? strings[base]?.[key] ?? strings['tr']?.[key] ?? key;
}

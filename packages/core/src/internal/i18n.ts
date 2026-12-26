export type Strings = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** Texts of an app: for each tag its keys, and under `*` keys for every tag that has them. */
export type AppStrings = Readonly<Record<string, Readonly<Record<string, string>>>>;

const added = new Map<string, Record<string, Record<string, string>>>();

/** The elements on the page, which have to show a text that comes later. */
export const live = new Set<{ requestUpdate(): void }>();

/**
 * Gives the elements their built-in texts in another language, or other English ones. An element
 * takes those of its closest `lang`. `bonbon-ui/strings.json` has every key.
 */
export function setStrings(lang: string, strings: AppStrings): void {
  const key = lang.toLowerCase();
  const all = added.get(key) ?? {};
  for (const [tag, texts] of Object.entries(strings)) all[tag] = { ...all[tag], ...texts };
  added.set(key, all);
  for (const element of live) element.requestUpdate();
}

let current = (): string | undefined => undefined;

/** The server renderer says here which language the page it is rendering has. */
export const setServerLang = (read: () => string | undefined): void => {
  current = read;
};

/** Language of the page on the server, where an element cannot look at its parents. */
export const serverLang = (): string => current() ?? 'en';

/** Closest `lang` of an element, walking up through shadow roots. Falls back to `fallback`. */
export function closestLang(el: Element, fallback = 'en'): string {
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

/**
 * Look up `key` in the texts of the app, then in `strings`: in the language, then in its base
 * language. Without one it is that of the app or the library in English, then the key.
 */
export function translate(strings: Strings, lang: string, key: string, tag = ''): string {
  const full = lang.toLowerCase();
  for (const one of [full, full.split('-')[0] ?? '', 'en']) {
    const own = added.get(one);
    const text = own?.[tag]?.[key] ?? own?.['*']?.[key] ?? strings[one]?.[key];
    if (text !== undefined) return text;
  }
  return key;
}

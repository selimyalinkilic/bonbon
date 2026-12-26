const numberFormats = new Map<string, Intl.NumberFormat>();

/** Cached `Intl.NumberFormat`; constructing one is expensive. */
export function numberFormat(lang: string, options?: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${lang}|${options ? JSON.stringify(options) : ''}`;
  let nf = numberFormats.get(key);
  if (!nf) {
    try {
      nf = new Intl.NumberFormat(lang, options);
    } catch {
      nf = new Intl.NumberFormat('en', options);
    }
    numberFormats.set(key, nf);
  }
  return nf;
}

/** Format a number for `lang` (e.g. progress `aria-valuetext`). */
export function formatNumber(
  value: number,
  lang: string,
  options?: Intl.NumberFormatOptions,
): string {
  return numberFormat(lang, options).format(value);
}

/** Locale-aware lowercase (Turkish `I` becomes `ı`); invalid tags fall back to the default. */
export function localeLower(text: string, lang: string): string {
  try {
    return text.toLocaleLowerCase(lang);
  } catch {
    return text.toLowerCase();
  }
}

/** Closest `lang` of an element, crossing shadow roots; `fallback` when none is set. */
export function resolveLang(el: Element, fallback = 'en'): string {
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

/** Without case and accents, so that `mugla` finds `Muğla` and `istanbul` finds `İstanbul`. */
export const fold = (text: string, lang: string): string =>
  localeLower(text, lang)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ı/g, 'i')
    .replace(/\s+/g, ' ')
    .trim();

/** A number with its unit as `Intl.NumberFormat` knows it (`percent`, `kilometer`), or alone. */
export function formatMeasure(value: number, lang: string, unit: string): string {
  const digits = { maximumFractionDigits: 10 };
  if (unit) {
    try {
      return formatNumber(value, lang, { ...digits, style: 'unit', unit });
    } catch {
      // Not a unit Intl knows: the number alone is still right.
    }
  }
  return formatNumber(value, lang, digits);
}

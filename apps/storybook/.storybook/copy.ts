/** Story copy. Turkish is the default (brand voice, design/README.md); English is the alternative. */

import type { LocaleGlobal } from './globals.js';

const tr = {
  'shell.placeholder.title': 'Token paketi henüz yok',
  'shell.placeholder.body':
    'Bu sayfa @bonbon-ui/tokens paketini okur. Paket derlendiğinde içerik burada görünür.',
  'shell.themeLight': 'Açık',
  'shell.themeDark': 'Koyu',
  'shell.replay': 'Yeniden oynat',
  'foundations.tokens.title': 'Tokenlar',
  'foundations.tokens.intro': 'Tüm görsel kararlar --bb-* değişkenleri olarak yayınlanır.',
  'foundations.colors.title': 'Renkler',
  'foundations.colors.intro':
    'Pastel dolgular iki temada da aynı kalır; çizgi ve metin ters döner.',
  'foundations.type.title': 'Yazı',
  'foundations.type.sample': 'Pastel renkler, sert çerçeveler',
  'foundations.spacing.title': 'Boşluk',
  'foundations.radius.title': 'Köşe ve derinlik',
  'foundations.radius.rest': 'Dinlenme',
  'foundations.radius.hover': 'Üzerine gelme',
  'foundations.radius.pressed': 'Basılı',
  'foundations.radius.small': 'Küçük',
  'foundations.motion.title': 'Hareket',
  'foundations.motion.character': 'Karakter',
  'foundations.motion.press': 'Bas',
  'foundations.motion.lift': 'Kalk',
  'foundations.motion.pop': 'Belir',
  'tests.toolbar.body': 'Araç çubuğu seçimleri hikâye kökünde öznitelik olur.',
} as const;

export type CopyKey = keyof typeof tr;

const en: Record<CopyKey, string> = {
  'shell.placeholder.title': 'The tokens package is not available yet',
  'shell.placeholder.body':
    'This page reads the @bonbon-ui/tokens package. Content appears here once it is built.',
  'shell.themeLight': 'Light',
  'shell.themeDark': 'Dark',
  'shell.replay': 'Replay',
  'foundations.tokens.title': 'Tokens',
  'foundations.tokens.intro': 'Every visual decision is published as a --bb-* variable.',
  'foundations.colors.title': 'Colors',
  'foundations.colors.intro': 'Pastel fills stay the same in both themes; line and text invert.',
  'foundations.type.title': 'Type',
  'foundations.type.sample': 'Pastel colors, hard borders',
  'foundations.spacing.title': 'Spacing',
  'foundations.radius.title': 'Radius and depth',
  'foundations.radius.rest': 'Rest',
  'foundations.radius.hover': 'Hover',
  'foundations.radius.pressed': 'Pressed',
  'foundations.radius.small': 'Small',
  'foundations.motion.title': 'Motion',
  'foundations.motion.character': 'Character',
  'foundations.motion.press': 'Press',
  'foundations.motion.lift': 'Lift',
  'foundations.motion.pop': 'Pop',
  'tests.toolbar.body': 'Toolbar choices become attributes on the story root.',
};

export const dictionaries: Record<LocaleGlobal, Record<CopyKey, string>> = { tr, en };

let current: LocaleGlobal = 'tr';

/** Called by the preview decorator before every render. */
export function setLocale(locale: LocaleGlobal): void {
  current = locale;
}

export function getLocale(): LocaleGlobal {
  return current;
}

/** Looks a string up in the active locale (or the one passed in). */
export function t(key: CopyKey, locale: LocaleGlobal = current): string {
  return dictionaries[locale][key];
}

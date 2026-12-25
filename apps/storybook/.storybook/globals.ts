/** Toolbar globals and the attributes they put on the story root (plan section 6). */

export const THEMES = ['light', 'dark', 'system', 'side-by-side'] as const;
export const ACCENTS = ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'] as const;
export const MOTIONS = ['mechanical', 'soft', 'calm', 'reduced'] as const;
export const RADII = ['square', 'soft', 'round'] as const;
export const DEPTHS = ['flat', 'low', 'base', 'deep'] as const;
export const LOCALES = ['tr', 'en'] as const;

export type ThemeGlobal = (typeof THEMES)[number];
export type AccentGlobal = (typeof ACCENTS)[number];
export type MotionGlobal = (typeof MOTIONS)[number];
export type RadiusGlobal = (typeof RADII)[number];
export type DepthGlobal = (typeof DEPTHS)[number];
export type LocaleGlobal = (typeof LOCALES)[number];

export interface BonbonGlobals {
  theme: ThemeGlobal;
  accent: AccentGlobal;
  motion: MotionGlobal;
  radius: RadiusGlobal;
  depth: DepthGlobal;
  locale: LocaleGlobal;
}

export const initialGlobals: BonbonGlobals = {
  theme: 'system',
  accent: 'lilac',
  motion: 'mechanical',
  radius: 'soft',
  depth: 'base',
  locale: 'en',
};

function pick<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((candidate) => candidate === value) ?? fallback;
}

/** Narrows whatever Storybook hands over to a complete, valid set of globals. */
export function resolveGlobals(raw: Record<string, unknown>): BonbonGlobals {
  return {
    theme: pick(THEMES, raw['theme'], initialGlobals.theme),
    accent: pick(ACCENTS, raw['accent'], initialGlobals.accent),
    motion: pick(MOTIONS, raw['motion'], initialGlobals.motion),
    radius: pick(RADII, raw['radius'], initialGlobals.radius),
    depth: pick(DEPTHS, raw['depth'], initialGlobals.depth),
    locale: pick(LOCALES, raw['locale'], initialGlobals.locale),
  };
}

function toolbar(title: string, icon: string, items: readonly string[]) {
  return { name: title, toolbar: { title, icon, items: [...items], dynamicTitle: true } };
}

export const globalTypes = {
  theme: toolbar('Theme', 'circlehollow', THEMES),
  accent: toolbar('Accent', 'paintbrush', ACCENTS),
  motion: toolbar('Motion', 'play', MOTIONS),
  radius: toolbar('Radius', 'sidebar', RADII),
  depth: toolbar('Depth', 'layers', DEPTHS),
  locale: toolbar('Locale', 'globe', LOCALES),
};

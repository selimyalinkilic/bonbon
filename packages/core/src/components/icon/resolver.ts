import type { IconDefinition } from '../../internal/icon.js';

/** Loads an icon module by name; resolves to `undefined` when it does not exist. */
export type IconResolver = (name: string) => Promise<IconDefinition | undefined>;

let resolver: IconResolver | undefined;

/** Install (or clear) the lazy resolver. `bonbon-ui/icon/lazy` installs one for `@bonbon-ui/icons`. */
export function setIconResolver(fn: IconResolver | undefined): void {
  resolver = fn;
}

export function getIconResolver(): IconResolver | undefined {
  return resolver;
}

/**
 * Semantic names (`success`, `warning`, `error`) that the drawn set covers with an existing glyph.
 * The sprite has one symbol per drawn icon, so sprite mode maps these to the glyph. Mirrors
 * `packages/icons/meta/aliases.json`.
 */
export const ICON_ALIASES: Readonly<Record<string, string>> = {
  success: 'circle-check',
  warning: 'alert',
  error: 'circle-x',
};

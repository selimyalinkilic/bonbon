import { svg, type TemplateResult } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';

/** Shape of an icon module from `@bonbon-ui/icons`: `{ name, body }`. */
export interface IconDefinition {
  readonly name: string;
  readonly body: string;
}

const registry = new Map<string, IconDefinition>();
let spriteUrl: string | undefined;

/** Register icons explicitly (tree-shaken, SSR-safe): `registerIcons({ iconCheck })`. */
export function registerIcons(icons: Record<string, IconDefinition>): void {
  for (const icon of Object.values(icons)) registry.set(icon.name, icon);
}

/** Use an SVG sprite (`<use href="url#bb-name">`) for names that are not registered. */
export function setIconSprite(url: string | undefined): void {
  spriteUrl = url;
}

export function hasIcon(name: string): boolean {
  return registry.has(name) || spriteUrl !== undefined;
}

/**
 * Render an icon inside a shadow root. The body comes from our own icons build (trusted, guarded
 * by the allow-list there). Returns `undefined` when the icon cannot be resolved.
 */
export function renderIcon(name: string): TemplateResult | undefined {
  const icon = registry.get(name);
  if (icon) return svg`${unsafeSVG(icon.body)}`;
  if (spriteUrl) return svg`<use href="${spriteUrl}#bb-${name}"></use>`;
  return undefined;
}

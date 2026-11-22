import { html } from 'lit';
import type { TemplateResult } from 'lit';

import { t } from '../../.storybook/copy.js';

export interface TokenEntry {
  name: string;
  value: string | { light: string; dark: string };
  usage?: string;
}

export interface TypeStyle {
  name: string;
  usage?: string;
}

export interface TokenSet {
  color: TokenEntry[];
  spacing: TokenEntry[];
  radius: TokenEntry[];
  shadow: TokenEntry[];
  duration: TokenEntry[];
  easing: TokenEntry[];
  typeStyles: TypeStyle[];
}

// Guarded import: resolves to nothing while packages/tokens has no build output.
const modules = import.meta.glob('../../../../packages/tokens/dist/index.js', { eager: true });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function entries(group: unknown): TokenEntry[] {
  if (!isRecord(group) || !Array.isArray(group['tokens'])) return [];
  return group['tokens'].filter(
    (item): item is TokenEntry => isRecord(item) && typeof item['name'] === 'string',
  );
}

/** Reads the `tokens` export of @bonbon-ui/tokens, or returns undefined when it is not built. */
export function loadTokens(): TokenSet | undefined {
  const mod = Object.values(modules)[0];
  if (!isRecord(mod) || !isRecord(mod['tokens'])) return undefined;
  const tokens = mod['tokens'];
  const groups =
    isRecord(tokens['type']) && Array.isArray(tokens['type']['groups'])
      ? tokens['type']['groups']
      : [];
  const typeStyles = groups.flatMap((group: unknown) =>
    isRecord(group) && Array.isArray(group['styles'])
      ? group['styles'].filter((s): s is TypeStyle => isRecord(s) && typeof s['name'] === 'string')
      : [],
  );
  return {
    color: entries(tokens['color']),
    spacing: entries(tokens['spacing']),
    radius: entries(tokens['radius']),
    shadow: entries(tokens['shadow']),
    duration: entries(tokens['duration']),
    easing: entries(tokens['easing']),
    typeStyles,
  };
}

export function placeholder(): TemplateResult {
  return html`
    <section class="bb-placeholder" data-testid="tokens-placeholder" role="note">
      <h2>${t('shell.placeholder.title')}</h2>
      <p>${t('shell.placeholder.body')}</p>
    </section>
  `;
}

/** Renders `body` with the tokens, or the placeholder when the package has not landed. */
export function withTokens(body: (tokens: TokenSet) => TemplateResult): TemplateResult {
  const tokens = loadTokens();
  return html`${foundationStyles}${tokens ? body(tokens) : placeholder()}`;
}

export function valueFor(entry: TokenEntry, theme: 'light' | 'dark'): string {
  return typeof entry.value === 'string' ? entry.value : entry.value[theme];
}

const foundationStyles = html`
  <style>
    .bb-placeholder {
      padding: 1.5rem;
      border: 2px dashed var(--bb-line, CanvasText);
      border-radius: var(--bb-radius-md, 14px);
      max-inline-size: 40rem;
    }
    .bb-f h2 {
      font: var(--bb-text-title, 700 28px/32px system-ui);
      margin: 0 0 0.5rem;
    }
    .bb-f p {
      margin: 0 0 1rem;
      color: var(--bb-ink-2, inherit);
    }
    .bb-eyebrow {
      font: var(--bb-text-eyebrow, 600 12px/16px ui-monospace, monospace);
      letter-spacing: var(--bb-tracking-eyebrow, 0.08em);
      text-transform: uppercase;
      color: var(--bb-ink-2, inherit);
    }
    .bb-f code {
      font: var(--bb-text-code, 13px/20px ui-monospace, monospace);
    }
    .bb-grid {
      display: grid;
      gap: 0.75rem;
      grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
    }
    .bb-card {
      padding: var(--bb-space-3, 12px);
      background: var(--bb-surface, Canvas);
      color: var(--bb-ink, CanvasText);
      border: 2px solid var(--bb-line, CanvasText);
      border-radius: var(--bb-radius-md, 14px);
    }
    .bb-swatch {
      display: block;
      block-size: 3rem;
      margin-block-end: 0.5rem;
      border: 2px solid var(--bb-line, CanvasText);
      border-radius: var(--bb-radius-sm, 8px);
    }
  </style>
`;

export { foundationStyles };

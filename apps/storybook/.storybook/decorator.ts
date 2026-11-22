import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { setLocale } from './copy.js';
import { resolveGlobals } from './globals.js';

type StoryResult = unknown;

function content(result: StoryResult): unknown {
  return typeof result === 'string' ? unsafeHTML(result) : result;
}

/**
 * Applies the toolbar globals as attributes on the story root, so stories exercise the real
 * cascade. `side-by-side` renders the story twice, once forced light and once forced dark.
 */
export function withBonbonGlobals(
  story: () => StoryResult,
  context: { globals: Record<string, unknown> },
): TemplateResult {
  const g = resolveGlobals(context.globals);
  setLocale(g.locale);
  const sideBySide = g.theme === 'side-by-side';
  const pane = (theme: 'light' | 'dark'): TemplateResult => html`
    <div class="bb-story-pane" data-testid="story-pane-${theme}" data-theme=${theme}>
      ${content(story())}
    </div>
  `;
  return html`
    <div
      class="bb-story-root"
      data-testid="story-root"
      data-theme=${sideBySide ? 'system' : g.theme}
      data-accent=${g.accent}
      data-motion=${g.motion}
      data-radius=${g.radius}
      data-depth=${g.depth}
      lang=${g.locale}
    >
      ${
        sideBySide
          ? html`<div class="bb-story-split">${pane('light')}${pane('dark')}</div>`
          : content(story())
      }
    </div>
  `;
}

import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { t } from '../../.storybook/copy.js';
import { valueFor, withTokens } from './tokens-source.js';
import type { TokenEntry } from './tokens-source.js';

const meta: Meta = {
  title: 'Foundations/Colors',
  tags: ['!autodocs'],
};

export default meta;
type Story = StoryObj;

const pane = (theme: 'light' | 'dark', label: string, colors: TokenEntry[]) => html`
  <div class="bb-card bb-f" data-theme=${theme} data-testid="colors-${theme}">
    <h2>${label}</h2>
    <div class="bb-grid">
      ${colors.map(
        (token) => html`
          <div class="bb-card">
            <span class="bb-swatch" style="background: var(--bb-${token.name})"></span>
            <code>--bb-${token.name}</code>
            <p class="bb-eyebrow">${valueFor(token, theme)}</p>
          </div>
        `,
      )}
    </div>
  </div>
`;

export const BothThemes: Story = {
  render: () =>
    withTokens(
      (tokens) => html`
        <div class="bb-f">
          <h2>${t('foundations.colors.title')}</h2>
          <p>${t('foundations.colors.intro')}</p>
          <div class="bb-grid" style="grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr))">
            ${pane('light', t('shell.themeLight'), tokens.color)}
            ${pane('dark', t('shell.themeDark'), tokens.color)}
          </div>
        </div>
      `,
    ),
};

import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { t } from '../../.storybook/copy.js';
import { valueFor, withTokens } from './tokens-source.js';

const meta: Meta = {
  title: 'Foundations/Tokens',
  tags: ['!autodocs'],
};

export default meta;
type Story = StoryObj;

export const Overview: Story = {
  render: () =>
    withTokens(
      (tokens) => html`
        <div class="bb-f">
          <h2>${t('foundations.tokens.title')}</h2>
          <p>${t('foundations.tokens.intro')}</p>
          <div class="bb-grid">
            ${[
              ...tokens.color,
              ...tokens.spacing,
              ...tokens.radius,
              ...tokens.duration,
              ...tokens.easing,
            ].map(
              (token) => html`
                <div class="bb-card" data-testid="token-${token.name}">
                  <code>--bb-${token.name}</code>
                  <p class="bb-eyebrow">${valueFor(token, 'light')}</p>
                </div>
              `,
            )}
          </div>
        </div>
      `,
    ),
};

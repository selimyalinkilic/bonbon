import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { t } from '../../.storybook/copy.js';
import { valueFor, withTokens } from './tokens-source.js';

const meta: Meta = {
  title: 'Foundations/Radius and depth',
  tags: ['!autodocs'],
};

export default meta;
type Story = StoryObj;

const shadowLabels = {
  'shadow-rest': 'foundations.radius.rest',
  'shadow-hover': 'foundations.radius.hover',
  'shadow-pressed': 'foundations.radius.pressed',
  'shadow-small': 'foundations.radius.small',
} as const;

export const RadiusAndDepth: Story = {
  render: () =>
    withTokens(
      (tokens) => html`
        <div class="bb-f">
          <h2>${t('foundations.radius.title')}</h2>
          <div class="bb-grid" style="margin-block-end: 1.5rem">
            ${tokens.radius.map(
              (token) => html`
                <div
                  class="bb-card"
                  style="border-radius: var(--bb-${token.name}); background: var(--bb-mint); color: var(--bb-on-pastel)"
                >
                  <code>--bb-${token.name}</code>
                  <p class="bb-eyebrow" style="color: inherit">${valueFor(token, 'light')}</p>
                </div>
              `,
            )}
          </div>
          <div class="bb-grid">
            ${tokens.shadow.map(
              (token) => html`
                <div
                  class="bb-card"
                  style="box-shadow: var(--bb-${token.name}); margin: 0.5rem"
                  data-testid="shadow-${token.name}"
                >
                  <code>--bb-${token.name}</code>
                  <p class="bb-eyebrow">
                    ${
                      token.name in shadowLabels
                        ? t(shadowLabels[token.name as keyof typeof shadowLabels])
                        : token.name
                    }
                  </p>
                </div>
              `,
            )}
          </div>
        </div>
      `,
    ),
};

import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { t } from '../../.storybook/copy.js';
import { valueFor, withTokens } from './tokens-source.js';

const meta: Meta = {
  title: 'Foundations/Spacing',
  tags: ['!autodocs'],
};

export default meta;
type Story = StoryObj;

export const Scale: Story = {
  render: () =>
    withTokens(
      (tokens) => html`
        <div class="bb-f">
          <h2>${t('foundations.spacing.title')}</h2>
          ${tokens.spacing.map(
            (token) => html`
              <div style="display: flex; align-items: center; gap: 1rem; margin-block-end: 0.5rem">
                <code style="inline-size: 8rem">--bb-${token.name}</code>
                <span
                  style="display: block; block-size: 1rem; inline-size: var(--bb-${token.name}); background: var(--bb-lilac); border: 2px solid var(--bb-line)"
                ></span>
                <span class="bb-eyebrow">${valueFor(token, 'light')}</span>
              </div>
            `,
          )}
        </div>
      `,
    ),
};

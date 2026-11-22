import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { t } from '../../.storybook/copy.js';
import { withTokens } from './tokens-source.js';

const meta: Meta = {
  title: 'Foundations/Type',
  tags: ['!autodocs'],
};

export default meta;
type Story = StoryObj;

export const Styles: Story = {
  render: () =>
    withTokens(
      (tokens) => html`
        <div class="bb-f">
          <h2>${t('foundations.type.title')}</h2>
          ${tokens.typeStyles.map(
            (style) => html`
              <div
                class="bb-card"
                style="margin-block-end: 0.75rem"
                data-testid="type-${style.name}"
              >
                <code>--bb-text-${style.name}</code>
                <div
                  style="font: var(--bb-text-${style.name}); letter-spacing: var(--bb-tracking-${style.name}, normal)"
                >
                  ${t('foundations.type.sample')}
                </div>
              </div>
            `,
          )}
        </div>
      `,
    ),
};

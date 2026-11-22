import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect } from 'storybook/test';

import { t } from '../../.storybook/copy.js';

const meta: Meta = {
  title: 'Tests/Toolbar',
  tags: ['!dev', '!autodocs', 'test'],
  render: () => html`<p>${t('tests.toolbar.body')}</p>`,
};

export default meta;
type Story = StoryObj;

function rootOf(canvasElement: HTMLElement): HTMLElement {
  const root = canvasElement.querySelector<HTMLElement>('[data-testid="story-root"]');
  if (!root) throw new Error('story root not found');
  return root;
}

/** Smoke test: every toolbar global lands as an attribute on the story root. */
export const GlobalsReachRoot: Story = {
  globals: {
    theme: 'dark',
    accent: 'mint',
    motion: 'soft',
    radius: 'round',
    depth: 'deep',
    locale: 'en',
  },
  play: async ({ canvasElement }) => {
    const root = rootOf(canvasElement);
    await expect(root).toHaveAttribute('data-theme', 'dark');
    await expect(root).toHaveAttribute('data-accent', 'mint');
    await expect(root).toHaveAttribute('data-motion', 'soft');
    await expect(root).toHaveAttribute('data-radius', 'round');
    await expect(root).toHaveAttribute('data-depth', 'deep');
    await expect(root).toHaveAttribute('lang', 'en');
  },
};

export const SideBySide: Story = {
  globals: { theme: 'side-by-side', locale: 'tr' },
  play: async ({ canvasElement }) => {
    const root = rootOf(canvasElement);
    await expect(root).toHaveAttribute('lang', 'tr');
    const panes = root.querySelectorAll('[data-testid^="story-pane-"]');
    await expect(panes).toHaveLength(2);
    await expect(panes[0]).toHaveAttribute('data-theme', 'light');
    await expect(panes[1]).toHaveAttribute('data-theme', 'dark');
  },
};

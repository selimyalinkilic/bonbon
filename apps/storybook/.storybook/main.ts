import type { StorybookConfig } from '@storybook/web-components-vite';

const config: StorybookConfig = {
  framework: '@storybook/web-components-vite',
  // Component, email and icon stories live next to their source; no edit per component.
  stories: [
    '../../../packages/*/src/**/*.mdx',
    '../../../packages/*/src/**/*.stories.ts',
    '../stories/**/*.stories.ts',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  typescript: { check: false },
  // Keep light-dark() as authored. Lowering it for older targets resolves the colours at :root,
  // so a nested data-theme (toolbar, side-by-side) would no longer switch them.
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    build: { ...viteConfig.build, cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
  }),
};

export default config;

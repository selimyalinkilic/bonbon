import { setCustomElementsManifest } from '@storybook/web-components-vite';
import type { Preview } from '@storybook/web-components-vite';
import { setStorybookHelpersConfig } from '@wc-toolkit/storybook-helpers';

import { withBonbonGlobals } from './decorator.js';
import { globalTypes, initialGlobals } from './globals.js';
import './preview.css';

// Bonbon styles from the tokens package. Both globs are empty until the package is built.
import.meta.glob('../../../packages/tokens/dist/{tokens,themes,fonts}.css', { eager: true });

// Custom Elements Manifest from the core package (args and argTypes come from it).
const manifests = import.meta.glob('../../../packages/core/custom-elements.json', {
  eager: true,
  import: 'default',
});
const manifest = Object.values(manifests)[0];
if (manifest) {
  setCustomElementsManifest(manifest as Parameters<typeof setCustomElementsManifest>[0]);
  setStorybookHelpersConfig({});
}

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [withBonbonGlobals],
  globalTypes,
  initialGlobals,
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: ['Foundations', 'Components', 'Icons', 'Email', 'Patterns', 'Tests'],
      },
    },
  },
};

export default preview;

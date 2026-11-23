// Run from packages/core: `cem analyze --config ../../tools/cem/custom-elements-manifest.config.mjs`.
import { bonbonTagsPlugin } from './bonbon-tags-plugin.mjs';

export default {
  globs: ['src/components/**/class.ts'],
  exclude: ['**/__tests__/**', '**/*.stories.ts', '**/*.test.ts'],
  outdir: 'dist',
  litelement: true,
  dev: false,
  plugins: [bonbonTagsPlugin()],
};

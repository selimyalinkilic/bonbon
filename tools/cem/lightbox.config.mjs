// Run from packages/lightbox: `cem analyze --config ../../tools/cem/lightbox.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

export default { ...config, globs: ['src/*/class.ts'] };

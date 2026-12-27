// Run from packages/cropper: `cem analyze --config ../../tools/cem/cropper.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

export default { ...config, globs: ['src/*/class.ts'] };

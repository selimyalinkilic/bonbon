// Run from packages/form-builder: `cem analyze --config ../../tools/cem/form-builder.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

export default { ...config, globs: ['src/*/class.ts'] };

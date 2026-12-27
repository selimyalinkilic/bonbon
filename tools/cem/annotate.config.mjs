// Run from packages/annotate: `cem analyze --config ../../tools/cem/annotate.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

export default { ...config, globs: ['src/*/class.ts'] };

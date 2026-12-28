// Run from packages/hotspots: `cem analyze --config ../../tools/cem/hotspots.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

export default { ...config, globs: ['src/*/class.ts'] };

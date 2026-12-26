// Run from packages/video: `cem analyze --config ../../tools/cem/video.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

export default { ...config, globs: ['src/*/class.ts'] };

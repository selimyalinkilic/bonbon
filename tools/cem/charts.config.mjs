// Run from packages/charts: `cem analyze --config ../../tools/cem/charts.config.mjs`.
import config from './custom-elements-manifest.config.mjs';

// The base classes are in it for the attributes that the charts share.
export default { ...config, globs: ['src/chart.ts', 'src/axes.ts', 'src/*/class.ts'] };

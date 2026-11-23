import { bonbonGuard } from './scripts/bonbon-guard.mjs';


/** @type {import('svgo').Config} */
const config = {
  multipass: true,
  plugins: [
    bonbonGuard('pre'),
    {
      name: 'preset-default',
      params: {
        overrides: {
          convertColors: { currentColor: false },
          cleanupIds: { remove: true },
          removeUnknownsAndDefaults: { keepRoleAttr: true },
          inlineStyles: false,
          mergePaths: false,
          convertPathData: { floatPrecision: 2 },
        },
      },
    },
    bonbonGuard('post'),
  ],
};

export default config;

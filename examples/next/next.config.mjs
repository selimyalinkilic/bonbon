import withLitSSR from '@lit-labs/nextjs';

// @lit-labs/nextjs (0.2.x) supports Next 13 to 15 and is a webpack plugin, so this example stays on
// Next 15 with the default webpack build (no --turbopack).
export default withLitSSR()({
  reactStrictMode: true,
  // The repository lints with the root ESLint config, not with next lint.
  eslint: { ignoreDuringBuilds: true },
  // The workspace packages ship ESM with `.js` extensions; Next compiles them as part of the app.
  transpilePackages: ['@bonbon-ui/react', 'bonbon-ui'],
});

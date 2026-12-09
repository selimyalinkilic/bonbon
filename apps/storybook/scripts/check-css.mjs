// Fails the build when light-dark() was lowered: that breaks nested data-theme overrides.
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../storybook-static/assets/', import.meta.url);
const css = readdirSync(dir)
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(new URL(file, dir), 'utf8'))
  .join('\n');

if (!css.includes('light-dark(') || css.includes('--lightningcss-light')) {
  console.error('check-css: light-dark() was transpiled in the Storybook build');
  process.exit(1);
}

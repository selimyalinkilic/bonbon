import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { extractCss, lintCssFiles } from '../css.ts';

const fixture = (name: string): string =>
  fileURLToPath(new URL(`../fixtures/css/${name}`, import.meta.url));

test('extractCss keeps line numbers and neutralises expressions', () => {
  const [block] = extractCss('const a = 1;\nconst s = css`\n  a { padding: ${x}; }\n  ${y}\n`;');
  assert.equal(block?.startLine, 2);
  assert.match(block?.css ?? '', /padding: var\(--_x, inherit\)/);
  assert.match(block?.css ?? '', /\/\* expr \*\//);
});

test('declarations without a rule are linted as the inside of one', () => {
  const [block] = extractCss('const hide = css`\n  position: absolute;\n`;');
  assert.equal(block?.css, 'x {\n  position: absolute;\n}');
});

test('broken fixture fails, fixed fixture passes', async () => {
  const broken = await lintCssFiles([fixture('broken.js')]);
  assert.ok(
    broken.some((f) => f.rule === 'css/no-invalid-properties'),
    JSON.stringify(broken),
  );
  assert.ok(
    broken.some((f) => f.rule === 'css/use-baseline'),
    JSON.stringify(broken),
  );
  assert.deepEqual(await lintCssFiles([fixture('fixed.js')]), []);
});

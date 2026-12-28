import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

/**
 * The published build must carry Ivy metadata (partial compilation). A plain `tsc` build leaves
 * `__decorate` calls that an AOT application rejects with NG2012. Run after `pnpm build`.
 */
for (const [folder, least] of [
  ['generated', 20],
  ['editor', 1],
  ['lightbox', 0],
  ['video', 0],
  ['annotate', 0],
  ['hotspots', 0],
  ['form-builder', 1],
  ['cropper', 0],
  ['charts', 0],
] as const) {
  const dir = new URL(`../dist/${folder}/`, import.meta.url);
  const files = readdirSync(dir).filter(
    (name) =>
      name.endsWith('.js') &&
      /@Component\(/.test(
        readFileSync(
          new URL(`../src/${folder}/${name.replace(/\.js$/, '.ts')}`, import.meta.url),
          'utf8',
        ),
      ),
  );

  test(`every wrapper in ${folder} is compiled with partial Ivy declarations`, () => {
    assert.ok(files.length > least, `dist/${folder} has no wrappers: run pnpm build first`);
    for (const name of files) {
      const code = readFileSync(new URL(name, dir), 'utf8');
      assert.match(code, /ɵɵngDeclareComponent/, `${name} has no Ivy declaration`);
      assert.doesNotMatch(code, /__decorate/, `${name} was compiled by plain tsc`);
    }
  });
}

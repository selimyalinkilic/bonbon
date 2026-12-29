import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

/** Files that need these letters: they test or explain how other languages are written. */
const ALLOWED = [
  /^apps\/docs\/(scripts\/verify-pages|test\/docs\.test)\.ts$/,
  /^packages\/core\/src\/components\/(avatar|combobox|command)\/__tests__\//,
  /^packages\/core\/src\/internal\/intl\.ts$/,
  /^packages\/email\/test\/email\.test\.ts$/,
  /^tools\/scripts\/english-only\.test\.ts$/,
];
const TEXT = /\.(astro|css|html|js|json|md|mdx|mjs|py|snapshot|svelte|svg|ts|tsx|txt|vue|ya?ml)$/;
/** Names of places and people keep their spelling. */
const NAMES = /Muğla|İstanbul|İzmir|Selim Yalınkılıç/g;

test('the repository is in English: no Turkish letters outside names of places', () => {
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n');
  const found = files
    .filter((f) => TEXT.test(f) && !ALLOWED.some((a) => a.test(f)) && existsSync(f))
    .flatMap((f) =>
      readFileSync(f, 'utf8')
        .split('\n')
        .flatMap((line, i) =>
          /[ğışĞİŞ]/.test(line.replace(NAMES, ''))
            ? [`${f}:${i + 1} ${line.trim().slice(0, 80)}`]
            : [],
        ),
    );
  assert.deepEqual(found, []);
});

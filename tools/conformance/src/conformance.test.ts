import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

import { loadReport, parseConformance, renderReport } from './index.ts';

const root = resolve(import.meta.dirname, '../../..');
const dir = join(root, 'accessibility');
const yaml = readFileSync(join(dir, 'conformance.yaml'), 'utf8');
const minor = (version: string): number => {
  const [major = 0, second = 0] = version.split('.').map(Number);
  return major * 1000 + second;
};

test('an unknown, missing or invalid criterion is rejected', () => {
  assert.throws(
    () => parseConformance(yaml.replace("'1.1.1'", "'9.9.9'")),
    (error: Error) => {
      assert.match(error.message, /unknown criterion 9\.9\.9/);
      assert.match(error.message, /criterion 1\.1\.1 is missing/);
      return true;
    },
  );
  assert.throws(
    () => parseConformance(yaml.replace('result: supports', 'result: yes!')),
    /unknown/,
  );
});

test('the review is not older than the released minor version', () => {
  const core = JSON.parse(readFileSync(join(root, 'packages/core/package.json'), 'utf8')) as {
    version: string;
  };
  const { version } = loadReport(dir);
  assert.ok(minor(version) >= minor(core.version), `reviewed ${version}, packages ${core.version}`);
});

test('without results the report says the screen reader pass is missing', () => {
  const report = { ...loadReport(dir), screenReaders: undefined };
  const page = renderReport(report, [{ tag: 'bb-x', slug: 'x', pattern: 'P', keys: ['Tab'] }]);
  assert.match(page, /No screen reader pass has been recorded/);
  assert.match(page, /\| \[`bb-x`\]\(\/components\/x\/\) \| P \| `Tab` \|/);
  const cells = [
    { tag: 'bb-x', result: 'pass' as const },
    { tag: 'bb-y', result: 'fail' as const, notes: 'silent' },
  ];
  const runs = [{ screenReader: 'VoiceOver', browser: 'Safari', os: 'macOS', cells }];
  const done = renderReport({ ...report, screenReaders: { version: '0.1.0', date: '', runs } }, []);
  assert.match(done, /1 of 2 \| `bb-y` \(fail: silent\)/);
});

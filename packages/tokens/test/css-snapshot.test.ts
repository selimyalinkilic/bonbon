import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build.ts';

// Snapshots live in test/snapshots. Regenerate only for an intended output change:
// UPDATE_SNAPSHOTS=1 pnpm -F @bonbon-ui/tokens test
const SNAPSHOT_DIR = fileURLToPath(new URL('./snapshots/', import.meta.url));

function compareSnapshot(name: string, actual: string): void {
  const path = join(SNAPSHOT_DIR, name);
  if (process.env['UPDATE_SNAPSHOTS'] === '1') {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, actual);
    return;
  }
  assert.equal(
    actual,
    readFileSync(path, 'utf8'),
    `${name} differs from its snapshot. If the change is intended, rerun with UPDATE_SNAPSHOTS=1.`,
  );
}

describe('generated CSS snapshots', () => {
  const out = `${mkdtempSync(join(tmpdir(), 'bb-snap-'))}/`;
  build(undefined, out);

  for (const name of ['tokens.css', 'themes.css']) {
    it(`${name} matches its snapshot`, () => {
      compareSnapshot(`${name}.snap`, readFileSync(`${out}${name}`, 'utf8'));
    });
  }
});

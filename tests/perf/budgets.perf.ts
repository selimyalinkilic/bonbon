/**
 * The size budgets must keep following plan section 11.8 (T-33). This runs the real measurement
 * (`packages/core/scripts/size-check.ts`, the same as `pnpm size`) and checks its report:
 * - nothing is over its enforced limit,
 * - the five headline budgets exist with the exact targets of the plan,
 * - every component folder has its own budget, none with a target above 9 KB,
 * - a limit above its target (recorded debt) stays within 10 %.
 *
 * So a budget cannot be loosened or dropped quietly. Needs `pnpm build` first.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { before, describe, it } from 'node:test';

const root = join(import.meta.dirname, '..', '..');
const KB = 1024;

interface Line {
  mark: string;
  name: string;
  bytes: number;
  target: number;
  limit: number;
}

const toBytes = (value: string, unit: string): number =>
  Math.round(Number(value) * (unit === 'KB' ? KB : 1));

/** `ok   bb-badge (...)   2.9 KB  (target 6.0 KB, limit 6.3 KB)` */
function parse(report: string): Line[] {
  const lines: Line[] = [];
  const pattern =
    /^(ok|DEBT|FAIL)\s+(.+?)\s+([\d.]+) (KB|B)\s+\(target ([\d.]+) (KB|B)(?:, limit ([\d.]+) (KB|B))?\)$/;
  for (const raw of report.split('\n')) {
    const m = pattern.exec(raw.trim());
    if (!m) continue;
    const target = toBytes(m[5]!, m[6]!);
    lines.push({
      mark: m[1]!,
      name: m[2]!,
      bytes: toBytes(m[3]!, m[4]!),
      target,
      limit: m[7] ? toBytes(m[7], m[8]!) : target,
    });
  }
  return lines;
}

let result: ReturnType<typeof spawnSync>;
let lines: Line[] = [];

before(() => {
  result = spawnSync('pnpm', ['exec', 'tsx', 'scripts/size-check.ts'], {
    cwd: join(root, 'packages/core'),
    encoding: 'utf8',
  });
  lines = parse(String(result.stdout));
});

const find = (start: string) => lines.find((l) => l.name.startsWith(start));

describe('size budgets follow the plan', () => {
  it('measures every budget and none is over its limit', () => {
    assert.ok(
      lines.length >= 20,
      `the report could not be read:\n${String(result.stdout)}${String(result.stderr)}`,
    );
    assert.equal(result.status, 0, String(result.stdout));
    assert.deepEqual(
      lines.filter((l) => l.mark === 'FAIL').map((l) => l.name),
      [],
    );
  });

  it('has the five headline budgets with the targets of section 11.8', () => {
    const expected: [string, number][] = [
      ['bonbon-ui: all elements + Lit', 60 * KB],
      ['bonbon-ui/button + Lit', 10 * KB],
      ['bonbon-ui/motion', 3 * KB],
      ['bonbon-ui/theme-init', 400],
      ['icon modules', 600],
    ];
    for (const [name, target] of expected) {
      const line = find(name);
      assert.ok(line, `no budget named "${name}"`);
      assert.equal(line.target, target, `${name}: target differs from the plan`);
    }
  });

  it('gives every component its own budget with a target of at most 9 KB', () => {
    const folders = readdirSync(join(root, 'packages/core/src/components'));
    const missing = folders.filter((dir) => !find(`bb-${dir} (`));
    assert.deepEqual(missing, [], 'components without a size budget');
    for (const dir of folders) {
      const line = find(`bb-${dir} (`)!;
      assert.ok(line.target <= 9 * KB, `${line.name}: target above 9 KB`);
    }
  });

  it('keeps recorded debt (limit above target) within 10 %', () => {
    const loose = lines
      .filter((l) => l.limit > l.target * 1.1)
      .map((l) => `${l.name}: limit ${l.limit} vs target ${l.target}`);
    assert.deepEqual(loose, []);
  });
});

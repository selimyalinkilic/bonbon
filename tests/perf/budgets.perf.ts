/**
 * The size budgets stay honest (T-33). This runs the real measurement
 * (`packages/core/scripts/size-check.ts`, the same as `pnpm size`) and checks its report:
 * - nothing is over its enforced limit,
 * - the five headline budgets exist with the exact targets written here,
 * - every component folder has its own budget, only the ones listed here with a target above 9 KB,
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

describe('size budgets', () => {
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

  it('has the five headline budgets with their targets', () => {
    const expected: [string, number][] = [
      ['bonbon-ui: all elements + Lit', 150 * KB],
      // 11.25 KB, the report has one decimal.
      ['bonbon-ui/button + Lit', 11.3 * KB],
      ['bonbon-ui/motion', 3 * KB],
      ['bonbon-ui/theme-init', 400],
      ['icon modules', 600],
    ];
    for (const [name, target] of expected) {
      const line = find(name);
      assert.ok(line, `no budget named "${name}"`);
      assert.equal(
        line.target,
        Math.round(target),
        `${name}: target changed, change it here too if that is on purpose`,
      );
    }
  });

  it('gives every component its own budget, above 9 KB only where another field or list is inside', () => {
    const folders = readdirSync(join(root, 'packages/core/src/components'));
    const missing = folders.filter((dir) => !find(`bb-${dir} (`));
    assert.deepEqual(missing, [], 'components without a size budget');
    const big = folders
      .map((dir) => [dir, find(`bb-${dir} (`)!.target / KB] as const)
      .filter(([, target]) => target > 9);
    assert.deepEqual(Object.fromEntries(big), {
      'color-picker': 12,
      combobox: 14,
      'country-select': 16,
      'date-picker': 15,
      'phone-input': 13,
      'time-picker': 12,
      tour: 10,
    });
  });

  it('keeps recorded debt (limit above target) within 10 %', () => {
    const loose = lines
      .filter((l) => l.limit > l.target * 1.1)
      .map((l) => `${l.name}: limit ${l.limit} vs target ${l.target}`);
    assert.deepEqual(loose, []);
  });
});

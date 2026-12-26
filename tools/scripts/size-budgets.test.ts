import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  type Budget,
  componentBudgets,
  formatBytes,
  KB,
  lintBudgets,
  verdict,
} from '../../packages/core/scripts/size-budgets.ts';

const budget = (target: number, limit: number): Budget => ({
  name: 'x',
  entry: 'dist/x.js',
  pkg: 'core',
  target,
  limit,
});

describe('verdict', () => {
  it('is ok up to the target, debt up to the limit, fail past it', () => {
    assert.equal(verdict({ budget: budget(100, 120), bytes: 100 }), 'ok');
    assert.equal(verdict({ budget: budget(100, 120), bytes: 101 }), 'debt');
    assert.equal(verdict({ budget: budget(100, 120), bytes: 120 }), 'debt');
    assert.equal(verdict({ budget: budget(100, 120), bytes: 121 }), 'fail');
    assert.equal(verdict({ budget: budget(100, 100), bytes: 101 }), 'fail');
  });
});

describe('lintBudgets', () => {
  it('rejects a limit below the target and a duplicate name', () => {
    assert.deepEqual(lintBudgets([budget(100, 100)]), []);
    assert.equal(lintBudgets([budget(100, 90)]).length, 1);
    assert.equal(lintBudgets([budget(1, 1), budget(1, 1)]).length, 1);
  });
});

describe('componentBudgets', () => {
  it('gives every component 6 KB except dialog, drawer, file-drop, menu, number-field, select and toast with 9 KB', () => {
    const byName = new Map(componentBudgets().map((b) => [b.name, b]));
    assert.equal(byName.get('bb-button (without Lit and icons)')?.target, 6 * KB);
    for (const name of ['dialog', 'drawer', 'file-drop', 'menu', 'number-field', 'select', 'toast'])
      assert.equal(byName.get(`bb-${name} (without Lit and icons)`)?.target, 9 * KB);
  });

  it('keeps the limit at the target unless one is passed', () => {
    const [first] = componentBudgets({ accordion: 7 * KB }).filter((b) =>
      b.name.startsWith('bb-accordion'),
    );
    assert.equal(first?.limit, 7 * KB);
    assert.ok(componentBudgets().every((b) => b.limit === b.target));
  });
});

describe('formatBytes', () => {
  it('prints bytes below 1 KB and kilobytes above', () => {
    assert.equal(formatBytes(400), '400 B');
    assert.equal(formatBytes(45 * KB), '45.0 KB');
  });
});

/** Standards gates (PLAN 18.3) for every component that has no spec file of its own here. */
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

import type { A11yContract } from '../../../tools/standards/lib/index.ts';
import { defineGates } from '../global/gate-suite.ts';

const components = resolve(import.meta.dirname, '../../../packages/core/src/components');

for (const name of readdirSync(components).sort()) {
  const file = join(components, name, `${name}.a11y.ts`);
  if (!existsSync(file) || existsSync(join(import.meta.dirname, `${name}.spec.ts`))) continue;
  const { a11y } = (await import(file)) as { a11y: A11yContract };
  defineGates(`bb-${name}`, a11y);
}

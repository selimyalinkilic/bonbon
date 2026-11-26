/** Package-wide: the Custom Elements Manifest is valid and every element has its a11y contract. */
import { join, resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { checkCemFile, distA11yLookup } from '../../../tools/standards/cem.ts';

const coreDist = resolve(import.meta.dirname, '..', '..', '..', 'packages/core/dist');

test('custom-elements.json passes schema, toolkit and contract checks', async () => {
  const errors = await checkCemFile(
    join(coreDist, 'custom-elements.json'),
    distA11yLookup(coreDist),
  );
  expect(errors).toEqual([]);
});

# @bonbon-ui/testing

Playwright helpers for the [Bonbon](https://www.npmjs.com/package/bonbon-ui) test contract: stable test ids, a fixed `data-state` vocabulary and a way to wait for motion.

## Install

```sh
npm install -D @bonbon-ui/testing @playwright/test
```

## Use

```ts
import { expect, test } from '@playwright/test';
import { bb, setMotion } from '@bonbon-ui/testing';

test('the confirm dialog opens', async ({ page }) => {
  await page.goto('/settings');
  await setMotion(page, 'reduced');
  const dialog = bb(page).by('confirm');
  await dialog.open();
  await expect(dialog.part('close')).toBeVisible();
});
```

## Links

- [Documentation](https://bonbon.sylab.dev/testing/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

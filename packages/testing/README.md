# @bonbonui/testing

[![npm version](https://img.shields.io/npm/v/@bonbonui/testing?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/testing) [![MIT license](https://img.shields.io/npm/l/@bonbonui/testing?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Playwright helpers for the [bonbonUI](https://www.npmjs.com/package/bonbonui) test contract: stable test ids, a fixed `data-state` vocabulary and a way to wait for motion.

## Install

```sh
npm install -D @bonbonui/testing @playwright/test
```

## Use

```ts
import { expect, test } from '@playwright/test';
import { bb, setMotion } from '@bonbonui/testing';

test('the confirm dialog opens', async ({ page }) => {
  await page.goto('/settings');
  await setMotion(page, 'reduced');
  const dialog = bb(page).by('confirm');
  await dialog.open();
  await expect(dialog.part('close')).toBeVisible();
});
```

## Links

- [Documentation](https://bonbonui.dev/testing/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/testing/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

---
title: 'Testing'
description: 'Test bonbonUI components without reaching into shadow DOM.'
---

Every element follows one [test contract](/testing/test-contract/):

1. Put `data-testid` on the host; internals are `${testid}__<part>`.
2. Read `data-state` from a fixed vocabulary.
3. Wait for `data-animating` to clear (or force reduced motion).

## Playwright

```bash
npm install -D @bonbon-ui/testing @playwright/test
```

```ts
import { test, expect } from '@playwright/test';
import { bb, setMotion, setTheme, waitForMotionIdle } from '@bonbon-ui/testing';

test('switch toggles', async ({ page }) => {
  await page.goto('/settings');
  await setMotion(page, 'reduced');
  await setTheme(page, 'dark');

  const sw = page.getByTestId('notifications');
  await sw.click();
  await waitForMotionIdle(sw);
  await expect(sw).toHaveAttribute('data-state', 'on');
});

test('generic handle', async ({ page }) => {
  const dialog = bb(page).by('confirm');
  await dialog.open();
  await expect(dialog.part('close')).toBeVisible();
});
```

Helpers: `bb(page).by(id)` for any element (with `open`, `close`, `toggle`, `part`), `waitForMotionIdle`, `setTheme`, `setMotion` and `setAccent`. Several elements also have typed helpers under `bb(page)`.

## Plain DOM testing

```js
const el = document.querySelector('[data-testid="notifications"]');
expect(el.getAttribute('data-state')).toBe('on');
expect(document.querySelector('[data-testid="notifications__track"]')).not.toBeNull();
```

Test ids on internals are also exposed as CSS parts, so a part you can test is a part you can style.

## Test in both themes

Run your visual and accessibility checks in light and dark: `setTheme(page, 'dark')`.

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

## The `data-state` vocabulary

`data-state` on the host always holds one word from this list; an element's page names the ones it uses. "Chosen" has several words on purpose, because each is tied to the role that owns it: checkbox and radio say `checked` / `unchecked`, a switch says `on` / `off`, a segment, tab and tab panel say `active` / `inactive`, and a list option says `selected` / `unselected`.

| Value           | Means                                                                               | Mirrors                                        |
| --------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------- |
| `idle`          | Nothing to report: the resting value of an element with no steady state of its own. |                                                |
| `open`          | Shown or expanded.                                                                  | `aria-expanded`, `popover`                     |
| `closed`        | Hidden or collapsed.                                                                | `aria-expanded`, `popover`                     |
| `checked`       | Chosen (checkbox, radio).                                                           | `aria-checked`                                 |
| `unchecked`     | Not chosen (checkbox, radio).                                                       | `aria-checked`                                 |
| `indeterminate` | Mixed (checkbox) or of unknown length (progress).                                   | `aria-checked="mixed"`, `aria-valuenow absent` |
| `on`            | A switch that is turned on.                                                         | `aria-checked on role=switch`                  |
| `off`           | A switch that is turned off.                                                        | `aria-checked on role=switch`                  |
| `active`        | The current segment, tab or tab panel.                                              | `aria-checked`, `aria-selected`                |
| `inactive`      | A segment, tab or tab panel that is not current.                                    | `aria-checked`, `aria-selected`                |
| `selected`      | The chosen option of a list.                                                        | `aria-selected`                                |
| `unselected`    | An option of a list that is not chosen.                                             | `aria-selected`                                |
| `loading`       | Work is under way.                                                                  | `aria-busy`                                    |
| `complete`      | The work finished (progress).                                                       |                                                |
| `valid`         | The value passes validation.                                                        | `aria-invalid=false`                           |
| `invalid`       | The value fails validation.                                                         | `aria-invalid=true`                            |
| `ready`         | The resource (an icon) resolved and is drawn.                                       |                                                |
| `missing`       | The resource (an icon) could not be found.                                          |                                                |
| `light`         | The light theme is active (theme toggle).                                           |                                                |
| `dark`          | The dark theme is active (theme toggle).                                            |                                                |
| `system`        | The theme follows the system (theme toggle).                                        |                                                |

Elements that keep no state of their own (a tab group, a segmented control) report the selection as `data-value` instead.

## Test in both themes

Run your visual and accessibility checks in light and dark: `setTheme(page, 'dark')`.

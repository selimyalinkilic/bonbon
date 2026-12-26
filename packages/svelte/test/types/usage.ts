/** Type-level usage of the Svelte wrappers; checked by tsc via test/types.test.ts. */
import type { ComponentProps } from 'svelte';

import type { Editor } from '../../src/editor/index.js';
import type { Button, Dialog, Input, Switch, Tabs } from '../../src/generated/index.js';

export const switchProps: ComponentProps<typeof Switch> = {
  checked: true,
  onchange: (event: Event) => event.type,
};
export const inputProps: ComponentProps<typeof Input> = {
  value: 'a',
  type: 'email',
  oninput: (event: Event) => event.type,
};
export const tabsProps: ComponentProps<typeof Tabs> = {
  value: 'a',
  'onbb-change': (event) => event.detail.value,
};
export const dialogProps: ComponentProps<typeof Dialog> = {
  open: true,
  'onbb-request-close': (event) => event.detail.reason,
};
export const buttonProps: ComponentProps<typeof Button> = { variant: 'ghost', loading: true };

// @ts-expect-error checked is a boolean
export const wrongProp: ComponentProps<typeof Switch> = { checked: 'yes' };
// @ts-expect-error variant is a closed union
export const wrongVariant: ComponentProps<typeof Button> = { variant: 'rainbow' };
// @ts-expect-error unknown handler for the dialog
export const wrongEvent: ComponentProps<typeof Dialog> = { 'onbb-explode': () => undefined };

export const editorProps: ComponentProps<typeof Editor> = {
  value: '{}',
  upload: async (file) => file.name,
};
// @ts-expect-error upload gives back an address
export const wrongUpload: ComponentProps<typeof Editor> = { upload: async () => 4 };

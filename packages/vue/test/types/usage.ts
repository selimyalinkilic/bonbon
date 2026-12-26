/** Type-level usage of the Vue wrappers; checked by tsc via test/types.test.ts. */
import { h } from 'vue';

import { BbEditor } from '../../src/editor/index.js';
import { BbButton, BbDialog, BbInput, BbSwitch, BbTabs } from '../../src/index.js';

export const ok = [
  h(BbButton, { variant: 'ghost', loading: true }),
  h(BbSwitch, { modelValue: true, 'onUpdate:modelValue': (value: boolean) => value }),
  h(BbInput, { modelValue: 'a', type: 'email' }),
  h(BbTabs, { value: 'a', 'onBb-change': (event: CustomEvent) => event.detail }),
  h(BbDialog, { open: true, 'onBb-request-close': (event: CustomEvent) => event.detail }),
];

// @ts-expect-error modelValue is a boolean for bb-switch
h(BbSwitch, { modelValue: 'yes' });
// @ts-expect-error variant is a closed union
h(BbButton, { variant: 'rainbow' });
// @ts-expect-error input type is a closed union
h(BbInput, { type: 'color' });

export const editor = h(BbEditor, { modelValue: '{}', upload: async (file: File) => file.name });
// @ts-expect-error upload gives back an address
h(BbEditor, { upload: async () => 4 });

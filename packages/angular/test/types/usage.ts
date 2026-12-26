/** Type-level usage of the Angular wrappers; checked by tsc via test/types.test.ts. */
import type { OutputEmitterRef } from '@angular/core';

import type { BbEditor } from '../../src/editor/index.js';
import type { BbButton, BbInput, BbSwitch } from '../../src/index.js';
import { BbTabs } from '../../src/index.js';

type InputValue<T> = T extends { (): infer V } ? V : never;

export const checked: InputValue<BbSwitch['checked']> = true;
export const value: InputValue<BbInput['value']> = 'a';
export const variant: InputValue<BbButton['variant']> = 'ghost';
// @ts-expect-error checked is a boolean input
export const wrongChecked: InputValue<BbSwitch['checked']> = 'yes';
// @ts-expect-error variant is a closed union
export const wrongVariant: InputValue<BbButton['variant']> = 'rainbow';

export const tabsChange: OutputEmitterRef<CustomEvent<{ value: string }>> = new BbTabs().bbChange;

// @ts-expect-error unknown output name
export const unknownOutput = new BbTabs().bbExplode;

export const upload: InputValue<BbEditor['upload']> = async (file) => file.name;
// @ts-expect-error upload gives back an address
export const wrongUpload: InputValue<BbEditor['upload']> = async () => 4;

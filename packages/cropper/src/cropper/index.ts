import { define } from 'bonbon-ui/internal';

import { BbCropper } from './class.js';

define('bb-cropper', BbCropper);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-cropper': BbCropper;
  }
}

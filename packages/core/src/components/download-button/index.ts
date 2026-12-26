import { define } from '../../internal/define.js';

import { BbDownloadButton } from './class.js';

define('bb-download-button', BbDownloadButton);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-download-button': BbDownloadButton;
  }
}

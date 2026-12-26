import { define } from '../../internal/define.js';

import { BbChatBubble } from './class.js';

define('bb-chat-bubble', BbChatBubble);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-chat-bubble': BbChatBubble;
  }
}

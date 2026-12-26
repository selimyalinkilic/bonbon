import { define } from '../../internal/define.js';

import { BbAvatar, BbAvatarGroup } from './class.js';

define('bb-avatar', BbAvatar);
define('bb-avatar-group', BbAvatarGroup);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-avatar': BbAvatar;
    'bb-avatar-group': BbAvatarGroup;
  }
}

import { define } from '../../internal/define.js';

import { BbBoard, BbBoardColumn } from './class.js';

define('bb-board-column', BbBoardColumn);
define('bb-board', BbBoard);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-board': BbBoard;
    'bb-board-column': BbBoardColumn;
  }
}

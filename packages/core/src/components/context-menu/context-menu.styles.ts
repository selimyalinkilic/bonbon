import { css } from 'lit';

export const styles = css`
  :host {
    position: relative;
    display: block;
  }
  /* Against the host, not the screen: will-change of the entrance would change its frame. */
  [part~='anchor'] {
    position: absolute;
    inset-block-start: var(--_y, 0);
    inset-inline-start: var(--_x, 0);
    inline-size: 1px;
    block-size: 1px;
    pointer-events: none;
  }
`;

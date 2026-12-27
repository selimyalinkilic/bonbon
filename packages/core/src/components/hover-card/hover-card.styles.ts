import { css } from 'lit';

/** On top of the styles of bb-popover, whose parts it shares. */
export const styles = css`
  :host {
    /* It stands around a link in a sentence. */
    display: inline;
  }
  [part~='anchor'] {
    display: inline-block;
  }
`;

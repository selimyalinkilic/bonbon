import { css } from 'lit';

/** On top of the bb-input styles. */
export const styles = css`
  :host {
    inline-size: 24rem;
  }
  [part~='field'] {
    flex-wrap: wrap;
    gap: 6px;
    padding-block: 5px;
    padding-inline: var(--bb-space-2);
    cursor: text;
  }
  [part~='tags'] {
    display: contents;
  }
  [part~='control'] {
    flex: 1 1 6rem;
    padding-inline-start: var(--bb-space-1);
  }
  [part~='input'] {
    block-size: calc(var(--_h) - 2 * var(--bb-line-width, 2px) - 10px);
  }
  bb-chip {
    animation: pop var(--bb-dur) var(--bb-ease);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

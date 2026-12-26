import { css } from 'lit';

/** On top of the bb-input styles, which draw the box, the focus ring and the error. */
export const styles = css`
  :host {
    /* The defaults of rows and max-rows, until the script sets them. */
    --_rows: 3;
    --_max: 9999;
    --_pad: var(--bb-space-2);
  }
  :host([size='sm']) {
    --_pad: var(--bb-space-1);
  }
  :host([size='lg']) {
    --_pad: var(--bb-space-3);
  }

  /* The text brings its own padding, so the scrollbar sits at the border. */
  [part~='field'] {
    min-block-size: 0;
    padding: 0;
    overflow: hidden;
  }
  [part~='input'] {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: calc(var(--_rows) * 1lh + 2 * var(--_pad));
    min-block-size: calc(var(--_rows) * 1lh + 2 * var(--_pad));
    max-block-size: calc(max(var(--_rows), var(--_max)) * 1lh + 2 * var(--_pad));
    margin: 0;
    padding: var(--_pad) var(--bb-space-3);
    border-radius: 0;
    resize: none;
    overflow: auto;
    overflow-wrap: anywhere;
  }
  :host([resize='auto']) [part~='input'] {
    block-size: auto;
    field-sizing: content;
  }
  :host([resize='vertical']) [part~='input'] {
    resize: vertical;
  }

  .foot {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--bb-space-3);
  }
  .notes {
    flex: 1;
    min-inline-size: 0;
  }
  [part~='counter'] {
    margin-inline-start: auto;
    padding-block-start: var(--bb-space-1);
    color: var(--bb-ink-2);
    font-size: 0.875em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .unit {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;

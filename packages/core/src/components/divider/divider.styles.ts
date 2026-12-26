import { css } from 'lit';

// The space is padding inside, not a margin of the host: `* { margin: 0 }` would take that away.
export const styles = css`
  :host {
    --_line: var(--bb-line-width, 2px) solid var(--bb-line);
    display: block;
  }
  :host([variant='dashed']) {
    --_line: var(--bb-line-width, 2px) dashed var(--bb-line);
  }
  [part~='base'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
    padding-block: var(--bb-divider-gap, var(--bb-space-4));
    font: var(--bb-text-label);
    color: var(--bb-ink-2);
  }
  [part~='base']::before,
  [part~='base']::after {
    content: '';
    flex: 1;
    border-block-start: var(--_line);
  }
  /* Without a label one line is enough: two dashed ones would not join. */
  :host(:not([label])) [part~='base']::after {
    display: none;
  }
  :host([orientation='vertical']) {
    display: inline-block;
    align-self: stretch;
    min-block-size: 1.5em;
    vertical-align: middle;
  }
  :host([orientation='vertical']) [part~='base'] {
    box-sizing: border-box;
    flex-direction: column;
    padding-block: 0;
    padding-inline: var(--bb-divider-gap, var(--bb-space-3));
    block-size: 100%;
    min-block-size: inherit;
  }
  :host([orientation='vertical']) [part~='base']::before,
  :host([orientation='vertical']) [part~='base']::after {
    border-block-start: 0;
    border-inline-start: var(--_line);
  }
  @media (forced-colors: active) {
    [part~='base']::before,
    [part~='base']::after {
      border-color: CanvasText;
    }
  }
`;

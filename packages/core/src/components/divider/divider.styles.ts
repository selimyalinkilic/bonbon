import { css } from 'lit';

export const styles = css`
  :host {
    --_line: var(--bb-line-width, 2px) solid var(--bb-line);
    display: block;
    margin-block: var(--bb-divider-gap, var(--bb-space-4));
  }
  :host([variant='dashed']) {
    --_line: var(--bb-line-width, 2px) dashed var(--bb-line);
  }
  [part~='base'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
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
    margin-block: 0;
    margin-inline: var(--bb-divider-gap, var(--bb-space-3));
    vertical-align: middle;
  }
  :host([orientation='vertical']) [part~='base'] {
    flex-direction: column;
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

import { css } from 'lit';

/** On top of the bb-input styles (box, focus ring, error) and the list of bb-select. */
export const styles = css`
  :host {
    inline-size: 16rem;
  }
  [part~='field'] {
    anchor-name: --bb-list-anchor;
    padding-inline-end: var(--bb-space-2);
    cursor: text;
  }
  [part~='input'] {
    text-overflow: ellipsis;
  }
  :host([data-invalid]) [part~='field'] {
    border-color: var(--bb-pink);
    animation: shake calc(var(--bb-dur) * 2) var(--bb-ease-calm);
  }
  :host([data-invalid]) .error-wrap {
    grid-template-rows: 1fr;
  }

  [part~='toggle'] {
    flex: none;
    display: inline-grid;
    place-items: center;
    inline-size: var(--_btn);
    block-size: var(--_btn);
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  [part~='toggle']:disabled {
    cursor: not-allowed;
  }
  [part~='toggle'] svg {
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  :host([data-state='open']) [part~='toggle'] svg {
    rotate: 180deg;
  }
  @media (hover: hover) {
    [part~='toggle']:hover:not(:disabled) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  /* A finger needs more room than the 28px buttons of a field. */
  @media (pointer: coarse) {
    :host {
      --_btn: 36px;
    }
  }

  ::slotted([data-filtered]) {
    display: none;
  }
  [part~='empty'] {
    padding: var(--bb-space-2) var(--bb-space-3);
    color: var(--bb-ink-2);
  }
  .status {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    :host([data-invalid]) [part~='field'] {
      border-color: Mark;
    }
  }
`;

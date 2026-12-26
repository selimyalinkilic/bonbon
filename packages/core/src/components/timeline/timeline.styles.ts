import { css } from 'lit';

import { srOnly } from '../../styles/sr-only.js';

export const styles = css`
  :host {
    display: block;
    /* The container below has no width of its own, so a flex row would squeeze it to nothing. */
    inline-size: 100%;
  }
  [part~='base'] {
    container-type: inline-size;
  }
  /* The events inherit their places: they stand right before any script runs. */
  @container (width >= 36rem) {
    :host([align='alternate']) slot {
      --_columns: minmax(0, 1fr) auto minmax(0, 1fr);
      --_rail: 2;
      --_odd: 3;
      --_even: 1;
      --_even-align: end;
    }
  }
`;

export const itemStyles = css`
  :host {
    /* Between the --bb-space-* steps: an icon of 16px with air around it. */
    --_size: 32px;
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    display: grid;
    grid-template-columns: var(--_columns, auto minmax(0, 1fr));
    column-gap: var(--bb-space-4);
  }
  .rail {
    grid-area: 1 / var(--_rail, 1);
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  [part~='marker'] {
    display: grid;
    place-items: center;
    flex: none;
    inline-size: var(--_size);
    block-size: var(--_size);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  :host([status='current']) [part~='marker'] {
    box-shadow: var(--bb-shadow-small);
  }
  /* A ring in the current marker: color alone would not tell it from the ones before it. */
  :host([status='current']) [part~='marker']::before {
    content: '';
    grid-area: 1 / 1;
    inline-size: 12px;
    block-size: 12px;
    border-radius: 50%;
    background: currentColor;
  }
  :host([status='upcoming']) [part~='marker'] {
    border-style: dashed;
    background: var(--bb-surface);
    color: var(--bb-ink-2);
  }
  slot[name='icon']::slotted(*) {
    position: relative;
    grid-area: 1 / 1;
  }
  slot[name='icon'] {
    display: contents;
  }
  [part~='line'] {
    flex: 1;
    inline-size: 0;
    min-block-size: var(--bb-space-4);
    border-inline-start: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  :host([status='current']) [part~='line'],
  :host([status='upcoming']) [part~='line'] {
    border-inline-start-style: dashed;
  }
  :host(:last-child) [part~='line'] {
    display: none;
  }
  .content {
    grid-area: 1 / var(--_odd, 2);
    min-inline-size: 0;
    padding-block: var(--bb-space-1) var(--bb-space-5);
    overflow-wrap: anywhere;
  }
  :host(:nth-child(even)) .content {
    grid-column: var(--_even, 2);
    text-align: var(--_even-align, start);
  }
  :host(:last-child) .content {
    padding-block-end: 0;
  }
  [part~='time'] {
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  [part~='heading'] {
    font: var(--bb-text-label);
    font-size: 1.1em;
  }
  [part~='heading'] ::slotted(*) {
    /* A reset or a heading style of the page would beat a plain rule for slotted content. */
    margin: 0 !important;
    font: inherit !important;
  }
  [part~='text'] {
    color: var(--bb-ink-2);
  }
  .sr {
    ${srOnly}
  }
`;

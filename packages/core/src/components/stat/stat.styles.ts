import { css } from 'lit';

import { srOnly } from '../../styles/sr-only.js';

export const styles = css`
  :host {
    /* Sizes between the title and the display style. */
    --_value: 40px;
    display: block;
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_value: 28px;
  }
  :host([size='lg']) {
    --_value: 60px;
  }
  :host([framed]) [part~='base'] {
    /* As high as its neighbors in a grid. */
    block-size: 100%;
    padding: var(--bb-space-5);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--bb-space-3);
  }
  [part~='label'] {
    font: var(--bb-text-label);
    color: var(--bb-ink-2);
  }
  slot[name='icon']::slotted(*) {
    flex: none;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-1) var(--bb-space-3);
  }
  [part~='value'] {
    font: var(--bb-text-title);
    font-size: var(--_value);
    line-height: 1.2;
    letter-spacing: var(--bb-tracking-title);
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  [part~='change'] {
    /* 3/10px sit between the --bb-space-* steps, as in bb-badge. */
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-1);
    padding: 3px 10px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-mint);
    color: var(--bb-on-pastel);
    font: var(--bb-text-label);
    font-size: 13px;
    line-height: 1.2;
    white-space: nowrap;
  }
  :host([trend='down']) [part~='change'],
  :host([tone='bad']) [part~='change'] {
    background: var(--bb-pink);
  }
  :host([trend='down'][tone='good']) [part~='change'] {
    background: var(--bb-mint);
  }
  :host([trend='flat'][tone='auto']) [part~='change'],
  :host([tone='neutral']) [part~='change'] {
    background: var(--bb-surface);
    color: var(--bb-ink);
  }
  svg {
    inline-size: 14px;
    block-size: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  [part~='note'] {
    font: var(--bb-text-body);
    font-size: 0.875rem;
    color: var(--bb-ink-2);
  }
  .sr {
    ${srOnly}
  }
`;

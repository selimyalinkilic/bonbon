import { css } from 'lit';

export const styles = css`
  :host {
    --_tone: var(--bb-sky);
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([hidden]) {
    display: none;
  }
  :host([variant='success']) {
    --_tone: var(--bb-mint);
  }
  :host([variant='warning']) {
    --_tone: var(--bb-butter);
  }
  :host([variant='error']) {
    --_tone: var(--bb-pink);
  }
  [part~='base'] {
    display: flex;
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
  }
  [part~='icon'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 48px;
    border-inline-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: var(--_tone);
    color: var(--bb-on-pastel);
  }
  svg {
    inline-size: 22px;
    block-size: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .content {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-2) var(--bb-space-4);
    min-inline-size: 0;
    padding: var(--bb-space-3) var(--bb-space-4);
  }
  .text {
    flex: 1 1 12rem;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  [part~='heading'] {
    display: block;
    font: var(--bb-text-label);
  }
  [part~='close'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 36px;
    block-size: 36px;
    margin: 6px;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  [part~='close'] svg {
    inline-size: 18px;
    block-size: 18px;
  }
  @media (hover: hover) {
    [part~='close']:hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  /* Closing folds the message, so what follows moves up instead of jumping. */
  .fold {
    display: grid;
    grid-template-rows: 1fr;
  }
  .fold > * {
    min-block-size: 0;
  }
  :host([data-closing]) .fold {
    grid-template-rows: 0fr;
    opacity: 0;
    transition:
      grid-template-rows calc(var(--bb-dur) * 0.6) var(--bb-ease-calm),
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  @media (forced-colors: active) {
    [part~='base'],
    [part~='icon'] {
      border-color: CanvasText;
    }
  }
`;

import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
`;

export const itemStyles = css`
  :host {
    display: block;
  }
  [part~='row'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: 36px;
    padding: 2px var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-sm);
    cursor: pointer;
    user-select: none;
    touch-action: manipulation;
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit);
  }
  @media (hover: hover) {
    [part~='row']:hover {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  :host([data-state='selected']) > [part~='row'] {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
  }
  [part~='row']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 1px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-small: none;
  }
  :host([disabled]) > [part~='row'] {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .arrow {
    flex: none;
    inline-size: 16px;
    block-size: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    visibility: hidden;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  .arrow:dir(rtl) {
    scale: -1 1;
  }
  :host([data-parent]) .arrow {
    visibility: visible;
  }
  :host([expanded]) .arrow {
    rotate: 90deg;
  }
  :host([expanded]) .arrow:dir(rtl) {
    rotate: -90deg;
  }
  .label {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  [part~='children'] {
    display: grid;
    grid-template-rows: 0fr;
    visibility: hidden;
    margin-inline-start: calc(var(--bb-space-2) + 9px);
    padding-inline-start: var(--bb-space-2);
    border-inline-start: 2px dashed color-mix(in srgb, var(--bb-line) 35%, transparent);
    transition:
      grid-template-rows calc(var(--bb-dur) * 0.8) var(--bb-ease-calm),
      visibility calc(var(--bb-dur) * 0.8);
  }
  :host([expanded]) > [part~='children'] {
    grid-template-rows: 1fr;
    visibility: visible;
  }
  .inner {
    min-block-size: 0;
    overflow: hidden;
    /* Room for the focus ring and the shadow, which the box would cut off. */
    margin: 0 -5px;
    padding: 0 5px;
  }
  :host([expanded]) > [part~='children'] > .inner {
    padding-block: 4px;
  }
  @media (forced-colors: active) {
    :host([data-state='selected']) > [part~='row'] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
`;

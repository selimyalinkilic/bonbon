import { css } from 'lit';

/** On top of the dialog styles: no card, the picture and its buttons lie on a dark layer. */
export const styles = css`
  /* Unlike a dialog it has content on the page. */
  :host {
    display: block;
  }

  /* Dark in both themes, so that the picture stands out. */
  [part~='backdrop'] {
    background: color-mix(in srgb, var(--bb-on-pastel) 88%, transparent);
  }
  [part~='panel'],
  dialog:not([open]) [part~='panel'] {
    box-shadow: none;
  }
  [part~='panel'] {
    display: grid;
    grid-template: minmax(0, 1fr) auto auto / minmax(0, 1fr);
    justify-items: center;
    gap: var(--bb-space-3);
    inline-size: 100%;
    block-size: 100%;
    border: 0;
    border-radius: 0;
    background: none;
  }
  @starting-style {
    dialog[open] [part~='panel'] {
      box-shadow: none;
    }
  }

  [part~='stage'] {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    place-items: center;
    inline-size: 100%;
    block-size: 100%;
    /* The buttons and the hard shadow keep their room. */
    box-sizing: border-box;
    padding-block-start: 3.5rem;
    padding-inline-end: var(--bb-space-1);
    padding-block-end: var(--bb-space-1);
    /* Two fingers zoom, one finger swipes. */
    touch-action: pinch-zoom;
  }
  [part~='stage'] > * {
    grid-area: 1 / 1;
  }
  [part~='picture'] {
    box-sizing: border-box;
    max-inline-size: 100%;
    max-block-size: 100%;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    animation: bb-lightbox-in var(--bb-dur) var(--bb-ease);
  }
  /* Still there for the browser, which would not load a hidden one. */
  [part~='picture'].loading {
    opacity: 0;
    animation: none;
  }
  @keyframes bb-lightbox-in {
    from {
      opacity: 0;
      scale: 0.96;
    }
  }
  bb-loading-dots {
    color: white;
  }

  .failed,
  [part~='caption'] {
    margin: 0;
    max-inline-size: 60ch;
    color: white;
    font: var(--bb-text-body);
    text-align: center;
    overflow-wrap: anywhere;
  }
  [part~='caption'] {
    max-block-size: 20dvh;
    overflow: auto;
  }

  [part~='bar'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
  }
  [part~='count'] {
    min-inline-size: 4rem;
    color: white;
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  [part~='close'],
  [part~='previous'],
  [part~='next'] {
    display: inline-grid;
    place-items: center;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
    margin: 0;
    padding: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-on-pastel);
    border-radius: var(--bb-radius-pill);
    background: white;
    color: var(--bb-on-pastel);
    cursor: pointer;
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  [part~='close'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 1;
  }
  @media (hover: hover) {
    :is([part~='close'], [part~='previous'], [part~='next']):hover:not([aria-disabled='true']) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  :is([part~='close'], [part~='previous'], [part~='next']):focus-visible {
    outline: 3px solid white;
    outline-offset: 3px;
  }
  [aria-disabled='true'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
  :is([part~='previous'], [part~='next']) svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  :is([part~='previous'], [part~='next']):dir(rtl) svg {
    scale: -1 1;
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

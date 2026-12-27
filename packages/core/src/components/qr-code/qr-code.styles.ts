import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    inline-size: var(--bb-qr-code-size, 12rem);
    max-inline-size: 100%;
    vertical-align: top;
  }
  [part~='base'] {
    position: relative;
    display: block;
    box-sizing: border-box;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: var(--bb-radius-md);
  }
  :host([framed]) [part~='base'] {
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    box-shadow: var(--bb-shadow-rest);
  }
  [part~='code'] {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  /* Dark on light in both themes and in high contrast: many cameras do not read it the other way
     round. A fill keeps its color there, a background would not. */
  .light {
    fill: var(--bb-qr-code-background, white);
  }
  .dark {
    fill: var(--bb-qr-code-color, var(--bb-on-pastel));
  }
  /* In the middle, over the modules that are left out for it. */
  [part~='logo'] {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }
  [part~='logo'] ::slotted(*) {
    display: block;
    inline-size: 19% !important;
    block-size: auto !important;
    max-block-size: 19%;
    aspect-ratio: 1;
    margin: 0 !important;
    object-fit: contain;
  }
  .long {
    margin: 0;
    padding: var(--bb-space-4);
    font: var(--bb-text-body);
  }
`;

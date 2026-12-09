import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
  }
  :host([accent='lilac']) {
    --bb-accent: var(--bb-lilac);
  }
  :host([accent='mint']) {
    --bb-accent: var(--bb-mint);
  }
  :host([accent='peach']) {
    --bb-accent: var(--bb-peach);
  }
  :host([accent='sky']) {
    --bb-accent: var(--bb-sky);
  }
  :host([accent='butter']) {
    --bb-accent: var(--bb-butter);
  }
  :host([accent='pink']) {
    --bb-accent: var(--bb-pink);
  }
  [part~='base'] {
    --_pad: var(--bb-card-padding, var(--bb-space-4));
    position: relative;
    display: flex;
    flex-direction: column;
    block-size: 100%;
    overflow: clip;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-lg) * var(--bb-radius-scale));
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
  }
  :host([elevation='flat']) [part~='base'] {
    box-shadow: none;
  }
  [hidden] {
    display: none;
  }
  [part~='media'] {
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  ::slotted([slot='media']) {
    display: block;
    inline-size: 100%;
  }
  [part~='header'] {
    display: flex;
    flex-direction: column;
    gap: var(--bb-space-1);
    padding: var(--_pad) var(--_pad) 0;
  }
  :host([accent]) [part~='header'] {
    padding-block-end: var(--_pad);
    background: var(--bb-accent);
    color: var(--bb-on-pastel);
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  ::slotted([slot='eyebrow']) {
    font: var(--bb-text-eyebrow);
    letter-spacing: var(--bb-tracking-eyebrow);
    text-transform: uppercase;
    color: inherit;
    opacity: 0.8;
  }
  ::slotted([slot='heading']) {
    margin: 0;
    font: var(--bb-text-title);
    letter-spacing: var(--bb-tracking-title);
  }
  [part~='link'] {
    color: inherit;
    text-decoration: none;
  }
  [part~='body'] {
    flex: 1;
    padding: var(--bb-space-2) var(--_pad) var(--_pad);
    color: var(--bb-ink-2);
    font: var(--bb-text-body);
  }
  :host([accent]) [part~='body'] {
    padding-block-start: var(--_pad);
  }
  [part~='footer'] {
    position: relative;
    z-index: 1; /* above the stretched link so nested buttons stay clickable */
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-3);
    padding: 0 var(--_pad) var(--_pad);
  }

  /* Block link: the primary link's pseudo-element covers the card, so the card is one tab stop. */
  [part~='link']::after,
  ::slotted(a[slot='heading'])::after,
  ::slotted(button[slot='heading'])::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
  }
  [part~='link']:focus-visible {
    outline: none;
  }
  [part~='link']:focus-visible::after,
  ::slotted(a[slot='heading']:focus-visible)::after,
  ::slotted(button[slot='heading']:focus-visible)::after {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
    border-radius: inherit;
  }
  :host([interactive]) [part~='base'],
  :host([href]:not([href=''])) [part~='base'] {
    cursor: pointer;
  }

  /* The href attribute reflects as empty on plain cards, so only a non-empty one counts.
     Only interactive cards move; this beats the lift and press primitives on specificity. */
  :host(:not([interactive], [href]:not([href='']))) [part~='base'][part~='base'] {
    translate: none;
    box-shadow: var(--bb-shadow-rest);
  }
  :host(:not([interactive], [href]:not([href='']))[elevation='flat']) [part~='base'][part~='base'] {
    box-shadow: none;
  }
`;

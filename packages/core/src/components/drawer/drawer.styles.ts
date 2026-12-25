import { css } from 'lit';

/** On top of the dialog styles: where the panel sits, how large it is and how it travels. */
export const styles = css`
  :host {
    --_w: var(--bb-drawer-size, 24rem);
    --_h: var(--bb-drawer-size, 60dvh);
  }
  :host([size='sm']) {
    --_w: var(--bb-drawer-size, 18rem);
    --_h: var(--bb-drawer-size, 40dvh);
  }
  :host([size='lg']) {
    --_w: var(--bb-drawer-size, 36rem);
    --_h: var(--bb-drawer-size, 85dvh);
  }
  :host([size='full']) {
    --_w: var(--bb-drawer-size, 100%);
    --_h: var(--bb-drawer-size, 100%);
  }

  /* The panel floats a little off the edges, so its border and hard shadow stay whole. */
  dialog {
    padding: var(--bb-space-3);
    /* Not hidden: focus goes to a button that is still off screen, and a scrollable box would jump
       there instead of letting the panel slide in. */
    overflow: clip;
    place-items: stretch end;
  }
  :host([placement='start']) dialog {
    place-items: stretch start;
  }
  :host([placement='top']) dialog {
    place-items: start center;
  }
  :host([placement='bottom']) dialog {
    place-items: end center;
  }

  /* --_away points out of the screen, --_nudge is the same direction but short. The long way goes
     with the calm curve and only the short one springs: an overshoot of the whole width would
     tear the panel off its edge. Under reduced motion --bb-distance is 0, so min() and max() keep
     the panel in place. */
  [part~='panel'] {
    --_away: min(100% + var(--bb-space-5), var(--bb-distance) * 9999) 0;
    --_nudge: calc(var(--bb-distance) * 14), 0px;
    block-size: 100%;
    transform: translate(0, 0);
    transition:
      translate calc(var(--bb-dur) * 0.5) var(--bb-ease-calm),
      transform var(--bb-dur) var(--bb-ease);
  }
  :host([placement='start']) [part~='panel'],
  :host([placement='end']) [part~='panel']:dir(rtl) {
    --_away: max(-100% - var(--bb-space-5), var(--bb-distance) * -9999) 0;
    --_nudge: calc(var(--bb-distance) * -14), 0px;
  }
  :host([placement='start']) [part~='panel']:dir(rtl) {
    --_away: min(100% + var(--bb-space-5), var(--bb-distance) * 9999) 0;
    --_nudge: calc(var(--bb-distance) * 14), 0px;
  }
  :host([placement='top']) [part~='panel'],
  :host([placement='bottom']) [part~='panel'] {
    inline-size: min(48rem, 100%);
    block-size: auto;
    max-block-size: min(var(--_h), 100%);
  }
  :host([placement='top']) [part~='panel'] {
    --_away: 0 max(-100% - var(--bb-space-5), var(--bb-distance) * -9999);
    --_nudge: 0px, calc(var(--bb-distance) * -14);
  }
  :host([placement='bottom']) [part~='panel'] {
    --_away: 0 min(100% + var(--bb-space-5), var(--bb-distance) * 9999);
    --_nudge: 0px, calc(var(--bb-distance) * 14);
  }
  :host([size='full']) [part~='panel'] {
    inline-size: 100%;
    block-size: 100%;
  }

  dialog:not([open]) [part~='panel'] {
    translate: var(--_away);
    transform: translate(var(--_nudge));
    scale: 1;
    box-shadow: var(--bb-shadow-rest);
  }
  @starting-style {
    dialog[open] [part~='panel'] {
      translate: var(--_away);
      transform: translate(var(--_nudge));
      scale: 1;
      box-shadow: var(--bb-shadow-rest);
    }
  }

  /* Without a focus trap the page behind stays usable: only the panel takes clicks. */
  :host([non-modal]) dialog {
    position: fixed;
    z-index: 10;
    pointer-events: none;
  }
  :host([non-modal]) [part~='panel'] {
    pointer-events: auto;
  }
  :host([non-modal]) [part~='backdrop'] {
    display: none;
  }

  /* On touch the header is the handle; the browser keeps scrolling in the other direction. */
  [part~='header'] {
    position: relative;
    touch-action: pan-y;
  }
  :host(:is([placement='top'], [placement='bottom'])) [part~='header'] {
    touch-action: pan-x;
  }
  :host([non-dismissible]) [part~='header'] {
    touch-action: auto;
  }
  @media (pointer: coarse) {
    :host([placement='bottom']:not([non-dismissible])) [part~='header'] {
      padding-block-start: var(--bb-space-5);
    }
    :host([placement='bottom']:not([non-dismissible])) [part~='header']::before {
      content: '';
      position: absolute;
      inset-block-start: var(--bb-space-2);
      inset-inline: 0;
      inline-size: 3rem;
      block-size: 0.375rem;
      margin-inline: auto;
      border-radius: var(--bb-radius-pill);
      background: var(--bb-ink-2);
    }
  }
`;

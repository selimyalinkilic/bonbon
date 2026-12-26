import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    vertical-align: middle;
  }
  /* The 44px square meets the 2.5.8 target size with room to spare; override with --bb-theme-toggle-size. */
  [part~='button'] {
    position: relative;
    display: inline-grid;
    place-items: center;
    inline-size: var(--bb-theme-toggle-size, 44px);
    block-size: var(--bb-theme-toggle-size, 44px);
    margin: 0;
    padding: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-rest);
    cursor: pointer;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  [part~='button']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-rest: none;
    --bb-shadow-hover: none;
  }
  @media (hover: hover) {
    [part~='button']:hover:not(:active) {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  [part~='button']:active {
    translate: var(--bb-depth) var(--bb-depth);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }

  [part~='icon'] {
    position: relative;
    display: grid;
    place-items: center;
    inline-size: 24px;
    block-size: 24px;
  }
  .icon {
    grid-area: 1 / 1;
    inline-size: 24px;
    block-size: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0;
    rotate: -90deg;
    scale: 0.4;
    transition:
      opacity var(--bb-dur-fade) var(--bb-ease-exit),
      rotate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease);
  }
  :host([data-state='light']) .icon-light,
  :host([data-state='dark']) .icon-dark,
  :host([data-state='system']) .icon-system {
    opacity: 1;
    rotate: 0deg;
    scale: 1;
  }
  /* In two-state mode "system" shows the icon of the resolved theme (the button reads as dark or light). */
  :host([cycle='two'][data-state='system']) .icon-system {
    opacity: 0;
    rotate: -90deg;
    scale: 0.4;
  }
  :host([cycle='two'][data-state='system']:not([data-resolved='dark'])) .icon-light,
  :host([cycle='two'][data-state='system'][data-resolved='dark']) .icon-dark {
    opacity: 1;
    rotate: 0deg;
    scale: 1;
  }

  @media (forced-colors: active) {
    [part~='button'] {
      border-color: ButtonText;
      background: ButtonFace;
      color: ButtonText;
    }
  }
`;

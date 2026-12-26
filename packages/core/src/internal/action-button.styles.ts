import { css } from 'lit';

export const styles = css`
  :host {
    position: relative;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part~='base'] {
    gap: var(--bb-space-2);
    overflow: clip;
  }
  [part~='icon'],
  [part~='label'] {
    position: relative;
  }
  [part~='icon'] {
    display: grid;
    flex: none;
  }
  svg {
    inline-size: 1.2em;
    block-size: 1.2em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* The button at work stays readable: the icon turns instead of dots over the label. */
  :host([data-state='loading']) [part~='label'] {
    opacity: 1;
  }
  :host([data-state='loading']) svg {
    animation: turn calc(var(--bb-dur) * 2.5) linear infinite;
  }
  :host([data-state='complete']) [part~='base'] {
    background: var(--bb-mint);
    color: var(--bb-on-pastel);
  }
  :host([data-state='invalid']) [part~='base'] {
    background: var(--bb-pink);
    color: var(--bb-on-pastel);
  }
  :host([data-state='complete']) svg,
  :host([data-state='invalid']) svg {
    animation: land var(--bb-dur) var(--bb-ease);
  }
  :host([icon-only]) [part~='base'] {
    aspect-ratio: 1;
    padding-inline: var(--bb-button-padding-block, var(--_pad-block));
  }
  :host([icon-only]) [part~='label'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @keyframes turn {
    to {
      rotate: 360deg;
    }
  }
  @keyframes land {
    from {
      scale: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-state]) svg {
      animation: none;
    }
  }
`;

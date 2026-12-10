import { css } from 'lit';

export const styles = css`
  :host {
    --_pct: 0;
    --_h: var(--bb-progress-height, 14px);
    --_ring: var(--bb-progress-size, 72px);
    --_stripe: 28px;
    display: block;
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  :host([variant='ring']) {
    display: inline-block;
  }
  .head {
    display: flex;
    justify-content: space-between;
    gap: var(--bb-space-3);
    font: var(--bb-text-label);
  }
  .head.has-head {
    margin-block-end: var(--bb-space-2);
  }
  [part~='value'] {
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
    color: var(--bb-ink);
  }

  /* Bar: the fill grows with the spring curve and is clipped by the track. */
  [part~='track'] {
    position: relative;
    display: block;
    block-size: var(--_h);
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  [part~='fill'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    display: block;
    inline-size: calc(var(--_pct) * 1%);
    overflow: hidden;
    border-inline-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: var(--bb-accent);
    transition:
      inline-size var(--bb-dur) var(--bb-ease),
      background-color var(--bb-dur) var(--bb-ease-calm);
  }
  :host([data-value='0']) [part~='fill'] {
    border-inline-end-width: 0;
  }

  /* Complete: mint fill and one small pop of the track. */
  :host([data-state='complete']) [part~='fill'] {
    background: var(--bb-mint);
    border-inline-end-width: 0;
  }
  :host([data-state='complete']) [part~='track'] {
    animation: bb-progress-pop var(--bb-dur) var(--bb-ease);
  }
  @keyframes bb-progress-pop {
    40% {
      scale: 1.04;
    }
  }

  /* Indeterminate: candy stripes drift linearly inside the full-width fill. */
  :host([data-state='indeterminate']) [part~='fill'] {
    inline-size: 100%;
    border-inline-end-width: 0;
  }
  :host([data-state='indeterminate']) [part~='fill']::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: calc(100% + var(--_stripe));
    background: linear-gradient(
      135deg,
      var(--bb-accent) 25%,
      color-mix(in srgb, var(--bb-accent) 45%, var(--bb-surface)) 25% 50%,
      var(--bb-accent) 50% 75%,
      color-mix(in srgb, var(--bb-accent) 45%, var(--bb-surface)) 75%
    );
    background-size: var(--_stripe) var(--_stripe);
    animation: bb-progress-drift calc(var(--bb-dur) * 3) linear infinite;
  }
  :host([data-offscreen]) [part~='fill']::before,
  :host([data-offscreen]) .arc,
  :host([data-offscreen]) .ring svg {
    animation-play-state: paused;
  }
  @keyframes bb-progress-drift {
    to {
      translate: calc(var(--_stripe) * -1) 0;
    }
  }
  :host(:dir(rtl)) [part~='fill']::before {
    animation-direction: reverse;
  }

  /* Ring: three circles on one viewBox; the arc is measured on a pathLength of 100. */
  :host([variant='ring']) .head {
    justify-content: center;
  }
  [part~='track'].ring {
    display: grid;
    place-items: center;
    inline-size: var(--_ring);
    block-size: var(--_ring);
    overflow: visible;
    border: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }
  .ring svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    rotate: -90deg;
    fill: none;
  }
  .ring circle {
    fill: none;
  }
  .outline {
    stroke: var(--bb-line);
    stroke-width: 7.5;
  }
  .bg {
    stroke: var(--bb-surface);
    stroke-width: 4;
  }
  [part~='fill'].arc {
    position: static;
    inline-size: auto;
    border: 0;
    background: none;
    stroke: var(--bb-accent);
    stroke-width: 4;
    stroke-dasharray: calc(var(--_pct) * 1) 100;
    transition:
      stroke-dasharray var(--bb-dur) var(--bb-ease),
      stroke var(--bb-dur) var(--bb-ease-calm);
  }
  :host([data-state='complete']) [part~='fill'].arc {
    stroke: var(--bb-mint);
  }
  :host([data-state='indeterminate']) [part~='fill'].arc {
    stroke-dasharray: 25 100;
  }
  :host([data-state='indeterminate']) .ring svg {
    animation: bb-progress-spin calc(var(--bb-dur) * 3) linear infinite;
  }
  @keyframes bb-progress-spin {
    to {
      rotate: 270deg;
    }
  }
  .ring [part~='value'] {
    position: relative;
  }

  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Reduced motion: no drift, spin or pop; state stays readable through color and the border. */
  @media (prefers-reduced-motion: reduce) {
    :host([data-state='indeterminate']) [part~='fill']::before,
    :host([data-state='indeterminate']) .ring svg {
      animation: none;
    }
    :host([data-state='complete']) [part~='track'] {
      animation: none;
    }
    :host([data-state='indeterminate']) [part~='fill'].arc {
      stroke-dasharray: 100 0;
      stroke-dashoffset: 0;
      opacity: 0.6;
    }
  }
  @media (forced-colors: active) {
    [part~='track'] {
      border-color: CanvasText;
    }
    [part~='fill'] {
      background: Highlight;
    }
    .outline {
      stroke: CanvasText;
    }
    [part~='fill'].arc {
      stroke: Highlight;
    }
  }
`;

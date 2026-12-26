import { css } from 'lit';

/** The box shared by an avatar and the "+3" of a group. */
const box = css`
  :host {
    /* Avatar sizes sit between the --bb-space-* steps; override with --bb-avatar-size. */
    --_size: var(--bb-avatar-size, 44px);
    font: var(--bb-text-label);
  }
  :host([size='sm']) {
    --_size: var(--bb-avatar-size, 32px);
  }
  :host([size='lg']) {
    --_size: var(--bb-avatar-size, 64px);
  }
  :host([shape='square']) .circle {
    border-radius: calc(var(--_size) * 0.25);
  }
  .circle {
    display: grid;
    place-items: center;
    inline-size: var(--_size);
    block-size: var(--_size);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    font-size: calc(var(--_size) * 0.34);
    line-height: 1;
    user-select: none;
  }
  @media (forced-colors: active) {
    .circle {
      border-color: CanvasText;
    }
  }
`;

export const styles = [
  box,
  css`
    :host {
      --_bg: var(--bb-lilac);
      position: relative;
      display: inline-block;
      vertical-align: middle;
    }
    :host([data-tint='1']) {
      --_bg: var(--bb-mint);
    }
    :host([data-tint='2']) {
      --_bg: var(--bb-peach);
    }
    :host([data-tint='3']) {
      --_bg: var(--bb-sky);
    }
    :host([data-tint='4']) {
      --_bg: var(--bb-butter);
    }
    :host([data-tint='5']) {
      --_bg: var(--bb-pink);
    }
    :host([data-accent]) {
      --_bg: var(--bb-accent);
    }
    .circle {
      overflow: hidden;
      background: var(--bb-avatar-bg, var(--_bg));
      color: var(--bb-on-pastel);
    }
    .circle > * {
      grid-area: 1 / 1;
    }
    [part~='image'] {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      opacity: 0;
      transition: opacity var(--bb-dur) var(--bb-ease-calm);
    }
    :host([data-state='ready']) [part~='image'] {
      opacity: 1;
    }
    svg {
      inline-size: 60%;
      block-size: 60%;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
    }
    /* Shape as well as color: a full dot, a ring, and a dot with a bar. */
    [part~='status'] {
      position: absolute;
      inset-block-end: 0;
      inset-inline-end: 0;
      display: grid;
      place-items: center;
      inline-size: max(12px, 28%);
      aspect-ratio: 1;
      border: var(--bb-line-width, 2px) solid var(--bb-line);
      border-radius: 50%;
      background: var(--bb-mint);
    }
    :host([status='away']) [part~='status'] {
      background: radial-gradient(circle, var(--bb-surface) 35%, var(--bb-butter) 40%);
    }
    :host([status='busy']) [part~='status'] {
      background: linear-gradient(var(--bb-on-pastel) 0 0) center / 60% 2px no-repeat var(--bb-pink);
    }
  `,
];

export const groupStyles = [
  box,
  css`
    :host {
      display: inline-block;
      vertical-align: middle;
    }
    [part~='base'] {
      display: flex;
    }
    ::slotted(bb-avatar),
    [part~='more'] {
      transition: translate var(--bb-dur) var(--bb-ease);
    }
    ::slotted(bb-avatar:not(:first-child)),
    [part~='more'] {
      /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
      margin-inline-start: calc(var(--_size) * -0.18) !important;
    }
    ::slotted([data-over]) {
      display: none;
    }
    @media (hover: hover) {
      ::slotted(bb-avatar:hover) {
        z-index: 1;
        translate: 0 calc(var(--bb-distance) * -0.5);
      }
    }
    [part~='more'] {
      position: relative;
      background: var(--bb-surface);
      color: var(--bb-ink);
    }
    .sr {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
];

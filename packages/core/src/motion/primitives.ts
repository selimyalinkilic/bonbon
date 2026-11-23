/**
 * CSS motion primitives (PLAN section 3.2) as Lit `css` fragments.
 *
 * They act on the component's `base` part (`[part~='base']`) or on elements carrying the class
 * named in each comment, and only read `--bb-dur*`, `--bb-ease*`, `--bb-distance`, `--bb-stagger`
 * and `--bb-depth`, so all four `data-motion` characters work without extra code.
 * Matching global classes live in `styles/motion.css` (light DOM).
 */
import { css } from 'lit';

/** Hard-shadow press: `:active` or `[data-pressing]` on the host moves `base` by `--bb-depth`. */
export const press = css`
  [part~='base'] {
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host(:active) [part~='base'],
  :host([data-pressing]) [part~='base'] {
    translate: var(--bb-depth) var(--bb-depth);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }
`;

/** Hover lift, only on devices that can hover. Include before `press`. */
export const lift = css`
  [part~='base'] {
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  @media (hover: hover) {
    :host(:hover:not(:active, [data-pressing], [disabled])) [part~='base'] {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
`;

/** Entrance scale .6 to 1 (class `pop`); the mechanical curve overshoots on its own. */
export const pop = css`
  @keyframes bb-pop {
    from {
      scale: 0.6;
      opacity: 0;
    }
  }
  .pop {
    animation: bb-pop var(--bb-dur) var(--bb-ease) both;
  }
`;

/** Open state of popovers and dialogs (class `spring`): fades and travels in. */
export const springOpen = css`
  .spring {
    transition:
      opacity var(--bb-dur-fade) var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease),
      overlay var(--bb-dur-exit) allow-discrete,
      display var(--bb-dur-exit) allow-discrete,
      content-visibility var(--bb-dur-exit) allow-discrete;
  }
  .spring:is(:popover-open, [open]) {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
  @starting-style {
    .spring:is(:popover-open, [open]) {
      opacity: 0;
      translate: 0 var(--bb-distance);
      scale: 0.96;
    }
  }
`;

/** Closed state: exits are faster than entrances and never overshoot. */
export const springClose = css`
  .spring:not(:popover-open, [open]) {
    opacity: 0;
    translate: 0 var(--bb-distance);
    scale: 0.96;
    transition-duration: var(--bb-dur-exit);
    transition-timing-function: var(--bb-ease-exit);
  }
`;

/**
 * Height animation to `auto` (class `spring-size`, open with `[data-open]`; or `details` via
 * `::details-content`). Engines without `interpolate-size` open instantly.
 */
export const springSize = css`
  .spring-size {
    interpolate-size: allow-keywords;
    block-size: 0;
    overflow: clip;
    transition: block-size var(--bb-dur) var(--bb-ease);
  }
  .spring-size[data-open] {
    block-size: auto;
  }
  details {
    interpolate-size: allow-keywords;
  }
  details::details-content {
    block-size: 0;
    overflow: clip;
    transition:
      block-size var(--bb-dur) var(--bb-ease),
      content-visibility var(--bb-dur) allow-discrete;
  }
  details[open]::details-content {
    block-size: auto;
  }
`;

/** Moving pill of Segmented and Tabs. `placeIndicator()` sets `--bb-indicator-x/-w`. */
export const slideIndicator = css`
  [part~='indicator'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: var(--bb-indicator-w, 0);
    translate: var(--bb-indicator-x, 0) 0;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      inline-size var(--bb-dur) var(--bb-ease);
  }
`;

/** Children of `.stagger` delay by `min(i, max) * --bb-stagger`; `i` is `--bb-i`. */
export const stagger = css`
  .stagger > * {
    --bb-i: 0;
    transition-delay: calc(min(var(--bb-i), var(--bb-stagger-max, 8)) * var(--bb-stagger));
    animation-delay: calc(min(var(--bb-i), var(--bb-stagger-max, 8)) * var(--bb-stagger));
  }
  @supports (order: calc(sibling-index() * 1)) {
    .stagger > * {
      --bb-i: calc(sibling-index() - 1);
    }
  }
`;

/** `enter="rise|pop|fade|slide-<dir>"` on the host: runs on first render and on insertion. */
export const enter = css`
  :host([enter]) {
    transition:
      opacity var(--bb-dur-fade) var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease);
  }
  @starting-style {
    :host([enter='rise']) {
      opacity: 0;
      translate: 0 var(--bb-distance);
    }
    :host([enter='pop']) {
      opacity: 0;
      scale: 0.6;
    }
    :host([enter='fade']) {
      opacity: 0;
    }
    :host([enter='slide-up']) {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * 2);
    }
    :host([enter='slide-down']) {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * -2);
    }
    :host([enter='slide-left']) {
      opacity: 0;
      translate: calc(var(--bb-distance) * 2) 0;
    }
    :host([enter='slide-right']) {
      opacity: 0;
      translate: calc(var(--bb-distance) * -2) 0;
    }
  }
`;

/** Skeleton gradient sweep (class `shimmer`). Static under reduced motion. */
export const shimmer = css`
  @keyframes bb-shimmer {
    to {
      background-position-x: -200%;
    }
  }
  .shimmer {
    background-image: linear-gradient(
      100deg,
      var(--bb-surface) 30%,
      color-mix(in srgb, var(--bb-surface), var(--bb-ink) 10%) 50%,
      var(--bb-surface) 70%
    );
    background-size: 200% 100%;
    animation: bb-shimmer calc(var(--bb-dur) * 3) linear var(--bb-loop, infinite);
  }
  @media (prefers-reduced-motion: reduce) {
    .shimmer {
      animation: none;
    }
  }
`;

/** Horizontal shake for invalid input (class `shake`). */
export const shake = css`
  @keyframes bb-shake {
    20% {
      translate: -4px 0;
    }
    40% {
      translate: 4px 0;
    }
    60% {
      translate: -3px 0;
    }
    80% {
      translate: 2px 0;
    }
  }
  .shake {
    animation: bb-shake calc(var(--bb-dur) * 1.2) var(--bb-ease-calm);
  }
`;

/** Stroke draw-on for SVG paths with `pathLength="1"` (class `draw-on`). */
export const drawOn = css`
  @keyframes bb-draw-on {
    from {
      stroke-dashoffset: 1;
    }
  }
  .draw-on {
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
    animation: bb-draw-on calc(var(--bb-dur) * 0.6) var(--bb-ease-calm) both;
  }
`;

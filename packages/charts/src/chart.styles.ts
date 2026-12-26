import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-inline-size: 0;
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  [part~='base'] {
    container-type: inline-size;
  }
  [hidden] {
    display: none !important;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--bb-space-2) var(--bb-space-4);
    margin-block-end: var(--bb-space-3);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  [part~='legend'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-1) var(--bb-space-2);
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: 2rem;
    margin: 0;
    padding: 0 var(--bb-space-2);
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    font: var(--bb-text-label);
    font-size: 0.875rem;
    cursor: pointer;
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  @media (hover: hover) {
    button:hover {
      background: color-mix(in srgb, var(--bb-accent) 35%, transparent);
    }
  }
  button[aria-pressed='false'] {
    color: var(--bb-ink-2);
    text-decoration: line-through;
  }
  button[aria-pressed='false'] svg {
    opacity: 0.35;
  }
  [part~='toggle'] {
    margin-inline-start: auto;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .swatch {
    flex: none;
    inline-size: 1.25rem;
    block-size: 1rem;
    overflow: visible;
  }
  .swatch.box {
    inline-size: 1rem;
  }

  .view {
    position: relative;
  }
  [part~='plot'] {
    position: relative;
    block-size: var(--bb-chart-height, 16rem);
    touch-action: pan-y;
  }
  .picture {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
  }
  .defs {
    position: absolute;
    inline-size: 0;
    block-size: 0;
  }
  .pattern {
    fill: var(--bb-on-pastel);
    stroke: var(--bb-on-pastel);
    stroke-width: 1px;
    opacity: 0.55;
  }
  .pattern path {
    fill: none;
  }
  /* The keyboard moves a native range input, which lies over the picture unseen. */
  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  [part~='plot']:has(input:focus-visible) {
    border-radius: var(--bb-radius-sm);
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 4px;
  }
  [part~='empty'] {
    display: grid;
    place-items: center;
    block-size: 100%;
    margin: 0;
    border: var(--bb-line-width, 2px) dashed var(--bb-ink-2);
    border-radius: var(--bb-radius-md);
    color: var(--bb-ink-2);
  }

  text {
    font: 600 12px/1 var(--bb-font-sans);
    fill: var(--bb-ink-2);
    font-variant-numeric: tabular-nums;
  }
  .mid {
    text-anchor: middle;
  }
  .last {
    text-anchor: end;
  }
  .value,
  .goal,
  .tick.at {
    fill: var(--bb-ink);
  }
  /* A number over a line or a bar keeps a rim of the page around it. */
  .value,
  .goal {
    paint-order: stroke;
    stroke: var(--bb-surface);
    stroke-width: 4px;
    stroke-linejoin: round;
  }
  .grid {
    stroke: color-mix(in srgb, var(--bb-ink) 14%, transparent);
    stroke-width: 1px;
    shape-rendering: crispEdges;
  }
  .zero {
    stroke: var(--bb-line);
    stroke-width: var(--bb-line-width, 2px);
    stroke-linecap: round;
  }
  .target {
    stroke: var(--bb-ink);
    stroke-width: 2px;
    stroke-dasharray: 6 5;
  }
  .cross {
    stroke: var(--bb-ink-2);
    stroke-width: 1px;
  }

  .bar {
    stroke: var(--bb-line);
    stroke-width: var(--bb-line-width, 2px);
  }
  .bar.end {
    rx: calc(var(--bb-radius-sm) * 0.8);
  }
  .bar.thin {
    rx: 1px;
    stroke-width: 1px;
  }
  .case,
  .line {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* Dark in both themes: on a dark page the pastel itself is the contrast. */
  .case {
    stroke: var(--bb-on-pastel);
    stroke-width: 7px;
  }
  .line {
    stroke-width: 3px;
  }
  .swatch .case {
    stroke-width: 6px;
  }
  .swatch .line {
    stroke-width: 2.5px;
  }
  .area {
    opacity: 0.4;
  }
  .mark {
    stroke: var(--bb-on-pastel);
    stroke-width: 2px;
    stroke-linejoin: round;
  }
  .picture .mark {
    transition: scale calc(var(--bb-dur) * 0.5) var(--bb-ease);
  }
  .mark.at {
    scale: 1.45;
  }
  .slice,
  .none {
    stroke: var(--bb-line);
    stroke-width: var(--bb-line-width, 2px);
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }
  .none {
    fill: none;
  }
  .column,
  .part,
  .parts li {
    transition: opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  .dim {
    opacity: 0.35;
  }
  .parts .dim {
    opacity: 0.6;
  }

  [part~='tip'] {
    position: absolute;
    inset: 0 auto auto 0;
    z-index: 1;
    max-inline-size: 100%;
    padding: var(--bb-space-2) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
    font-size: 0.875rem;
    line-height: 1.4;
    white-space: nowrap;
    pointer-events: none;
    animation: bb-chart-tip calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  [part~='tip'] li {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
  }
  [part~='tip'] :is(.of, li span) {
    color: var(--bb-ink-2);
  }
  @keyframes bb-chart-tip {
    from {
      opacity: 0;
    }
  }

  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .shown {
    max-block-size: var(--bb-chart-height, 16rem);
    min-block-size: var(--bb-chart-height, 16rem);
    overflow: auto;
  }
  ::slotted(table),
  table {
    inline-size: 100%;
    border-collapse: collapse;
  }
  th,
  td {
    padding: var(--bb-space-2);
    border-block-end: 1px solid color-mix(in srgb, var(--bb-ink) 14%, transparent);
    text-align: end;
    font-variant-numeric: tabular-nums;
  }
  th:first-child {
    text-align: start;
  }

  /* The donut: ring and parts beside each other while there is room. */
  :host(bb-donut-chart) [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--bb-space-4) var(--bb-space-5);
  }
  :host(bb-donut-chart) .view {
    inline-size: min(100%, var(--bb-chart-height, 16rem));
  }
  :host(bb-donut-chart) .view:has(.shown) {
    inline-size: 100%;
  }
  :host(bb-donut-chart) .head {
    display: grid;
    flex: 1 1 13rem;
    order: 1;
    max-inline-size: 22rem;
    margin: 0;
  }
  :host(bb-donut-chart) .head:has(+ .view .shown) {
    flex-basis: 100%;
    max-inline-size: none;
  }
  .ring {
    aspect-ratio: 1;
    margin-inline: auto;
  }
  [part~='center'] {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    text-align: center;
    pointer-events: none;
  }
  [part~='center'] b {
    font: var(--bb-text-title);
    font-variant-numeric: tabular-nums;
  }
  [part~='center'] span {
    max-inline-size: 7rem;
    color: var(--bb-ink-2);
    font-size: 0.875rem;
    line-height: 1.3;
  }
  .parts {
    display: grid;
    gap: var(--bb-space-2);
  }
  .parts li {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
  }
  .parts .of {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .parts b,
  .parts .share {
    font-variant-numeric: tabular-nums;
  }
  .parts .share {
    min-inline-size: 3ch;
    color: var(--bb-ink-2);
    text-align: end;
  }

  /* The marks wait until somebody sees them, and then they grow. */
  .picture :is(.column, .case, .line, .area, .mark, .turn),
  .values {
    animation: bb-chart-in calc(var(--bb-dur) * 0.6) var(--bb-ease-calm) both paused;
  }
  .picture .column {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation-name: bb-chart-up;
    animation-duration: var(--bb-dur);
    animation-timing-function: var(--bb-ease);
    animation-delay: calc(min(var(--bb-i, 0), var(--bb-stagger-max, 8)) * var(--bb-stagger));
  }
  .picture .column.down {
    transform-origin: center top;
  }
  :host([horizontal]) .picture .column {
    transform-origin: left center;
    animation-name: bb-chart-along;
  }
  :host([horizontal]) .picture .column.down,
  :host([horizontal]:dir(rtl)) .picture .column {
    transform-origin: right center;
  }
  :host([horizontal]:dir(rtl)) .picture .column.down {
    transform-origin: left center;
  }
  .picture :is(.case, .line) {
    animation-name: bb-chart-line;
    animation-duration: calc(var(--bb-dur) * 2);
  }
  .picture :is(.area, .mark),
  .values {
    animation-delay: var(--bb-dur);
  }
  .picture .turn {
    animation-name: bb-chart-turn;
    animation-duration: calc(var(--bb-dur) * 1.5);
  }
  :host([data-seen]) .picture *,
  :host([data-seen]) .values {
    animation-play-state: running;
  }
  @keyframes bb-chart-in {
    from {
      opacity: 0;
    }
  }
  @keyframes bb-chart-up {
    from {
      transform: scaleY(0);
    }
  }
  @keyframes bb-chart-along {
    from {
      transform: scaleX(0);
    }
  }
  @keyframes bb-chart-line {
    from {
      stroke-dasharray: 1 1;
      stroke-dashoffset: 1;
    }
    to {
      stroke-dasharray: 1 1;
      stroke-dashoffset: 0;
    }
  }
  @keyframes bb-chart-turn {
    from {
      opacity: 0;
      transform: rotate(-90deg) scale(0.8);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .picture *,
    .values {
      animation: none !important;
    }
  }
  /* On paper nobody scrolls. */
  @media print {
    .picture *,
    .values {
      animation: none !important;
    }
  }
  @media (forced-colors: active) {
    .bar:not(.over),
    .slice {
      fill: Canvas;
      stroke: CanvasText;
    }
    .pattern {
      fill: CanvasText;
      stroke: CanvasText;
      opacity: 1;
    }
    .line {
      stroke: Highlight;
    }
    .mark {
      fill: Canvas;
    }
  }
`;

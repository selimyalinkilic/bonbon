import { css, unsafeCSS } from 'lit';

/** When an animation runs, decided by `trigger` (hover, :active, parent-set `data-on`, always). */
const ON = unsafeCSS(
  `:is([trigger='hover']:hover, [trigger='active']:active, [trigger='state'][data-on], [trigger='always'])`,
);
const SHAPES = unsafeCSS(':is(path, circle, rect, line, polyline, polygon, ellipse)');

export const styles = css`
  :host {
    display: inline-flex;
    flex: none;
    inline-size: fit-content;
    line-height: 0;
    vertical-align: middle;
  }
  [part~='svg'] {
    --_size: 1.25rem;
    display: block;
    inline-size: var(--bb-icon-size, var(--_size));
    block-size: auto;
    aspect-ratio: 1;
    overflow: visible;
    stroke-width: var(--bb-icon-stroke, 2.5);
  }
  :host([size='sm']) [part~='svg'] {
    --_size: 1rem;
  }
  :host([size='md']) [part~='svg'] {
    --_size: 1.25rem;
  }
  :host([size='lg']) [part~='svg'] {
    --_size: 1.5rem;
  }
  :host([size='xl']) [part~='svg'] {
    --_size: 2rem;
  }
  /* Unresolvable name: an empty 24x24 box, so layout does not jump. */
  :host([data-state='missing']) [part~='svg'] {
    inline-size: 1.5rem;
  }

  /* flip: rotate 180 degrees (chevrons); the \`flipped\` attribute holds it. */
  :host([flipped]) [part~='svg'] {
    rotate: 180deg;
  }
  :host([animation='flip']) [part~='svg'] {
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  :host([animation='flip']${ON}) [part~='svg'] {
    rotate: 180deg;
  }
  :host([animation='flip'][trigger='always']) [part~='svg'] {
    animation: bb-icon-flip var(--bb-dur) var(--bb-ease);
  }
  :host([animation='flip'][flipped]${ON}) [part~='svg'] {
    rotate: 0deg;
  }
  :host([animation='flip'][flipped][trigger='always']) [part~='svg'] {
    animation: none;
  }

  /* draw: stroke dashoffset 1 to 0 (every shape carries pathLength=1). */
  :host([animation='draw'][trigger='state']) [part~='svg'] ${SHAPES} {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    opacity: 0;
    transition:
      stroke-dashoffset calc(var(--bb-dur) * 0.6) var(--bb-ease-calm),
      opacity var(--bb-dur-press) var(--bb-ease-calm);
  }
  :host([animation='draw'][trigger='state'][data-on]) [part~='svg'] ${SHAPES} {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  :host(
      [animation='draw']:is([trigger='hover']:hover, [trigger='active']:active, [trigger='always'])
    )
    [part~='svg']
    ${SHAPES} {
    animation: bb-icon-draw calc(var(--bb-dur) * 0.6) var(--bb-ease-calm);
  }

  /* shake: three swings around the top center (bell). */
  :host([animation='shake']) [part~='svg'] {
    transform-origin: 50% 0;
  }
  :host([animation='shake']${ON}) [part~='svg'] {
    animation: bb-icon-shake calc(var(--bb-dur) * 1.2) var(--bb-ease);
  }

  /* spin: loader. Loops pause while off-screen (set by the element). */
  :host([animation='spin']${ON}) [part~='svg'] {
    animation: bb-icon-spin calc(var(--bb-dur) * 2.15) linear infinite;
  }
  :host([data-offscreen]) [part~='svg'] {
    animation-play-state: paused;
  }

  /* pop: scale .6 to 1.15 to 1. */
  :host([animation='pop']${ON}) [part~='svg'] {
    animation: bb-icon-pop var(--bb-dur) var(--bb-ease);
  }

  /* press: nudge 1px down-right while the parent control is pressed. */
  :host([animation='press']) [part~='svg'] {
    transition: translate var(--bb-dur-press) var(--bb-ease);
  }
  :host([animation='press']:is(:active, [data-pressing])) [part~='svg'] {
    translate: 1px 1px;
  }

  @keyframes bb-icon-flip {
    from {
      rotate: 0deg;
    }
  }
  @keyframes bb-icon-draw {
    from {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      opacity: 0;
    }
    2% {
      opacity: 1;
    }
    to {
      stroke-dasharray: 1;
      stroke-dashoffset: 0;
    }
  }
  @keyframes bb-icon-shake {
    0%,
    100% {
      rotate: 0deg;
    }
    8%,
    42%,
    75% {
      rotate: 14deg;
    }
    25%,
    58%,
    92% {
      rotate: -14deg;
    }
  }
  @keyframes bb-icon-spin {
    to {
      rotate: 360deg;
    }
  }
  @keyframes bb-icon-pop {
    0% {
      scale: 0.6;
      opacity: 0;
    }
    60% {
      scale: 1.15;
      opacity: 1;
    }
    100% {
      scale: 1;
    }
  }
  @keyframes bb-icon-pulse {
    50% {
      opacity: 0.45;
    }
  }

  /* Reduced motion (data-motion="reduced" or the OS setting): nothing moves, meaning stays. */
  :host([data-reduced]) [part~='svg'],
  :host([data-reduced]) [part~='svg'] ${SHAPES} {
    animation: none;
    transition: none;
  }
  :host([data-reduced][animation='spin']${ON}) [part~='svg'] {
    animation: bb-icon-pulse calc(var(--bb-dur-soft) * 3) ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([animation]) [part~='svg'],
    :host([animation]) [part~='svg'] ${SHAPES} {
      animation: none;
      transition: none;
    }
    :host([animation='spin']${ON}) [part~='svg'] {
      animation: bb-icon-pulse calc(var(--bb-dur-soft) * 3) ease-in-out infinite;
    }
  }
`;

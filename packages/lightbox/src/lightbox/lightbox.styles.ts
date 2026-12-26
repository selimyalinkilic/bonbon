import { css } from 'lit';

/** On top of the dialog styles: no card, the picture and its buttons lie on a dark layer. */
export const styles = css`
  /* Unlike a dialog it has content on the page. */
  :host {
    display: block;
  }

  /* Dark in both themes, so that the picture stands out. */
  [part~='backdrop'] {
    background: color-mix(in srgb, var(--bb-on-pastel) 88%, transparent);
  }
  [part~='panel'],
  dialog:not([open]) [part~='panel'] {
    box-shadow: none;
  }
  [part~='panel'] {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    grid-auto-rows: auto;
    justify-items: center;
    gap: var(--bb-space-3);
    inline-size: 100%;
    block-size: 100%;
    border: 0;
    border-radius: 0;
    background: none;
  }
  /* Alone on the screen, without the backdrop. */
  [part~='panel']:fullscreen {
    box-sizing: border-box;
    padding: var(--bb-space-4);
    background: var(--bb-on-pastel);
  }
  @starting-style {
    dialog[open] [part~='panel'] {
      box-shadow: none;
    }
  }

  [part~='stage'] {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    place-items: center;
    inline-size: 100%;
    block-size: 100%;
    /* The buttons and the hard shadow keep their room. */
    box-sizing: border-box;
    padding-block-start: 3.5rem;
    padding-inline-end: var(--bb-space-1);
    padding-block-end: var(--bb-space-1);
    /* Two fingers zoom, one finger swipes. */
    touch-action: pinch-zoom;
    container-type: size;
  }
  /* The viewer zooms the picture itself. */
  [part~='stage']:is(.zoomable, .zoomed) {
    touch-action: none;
  }
  .zoomable [part~='picture'] {
    cursor: zoom-in;
  }
  .pulls [part~='picture'] {
    cursor: grab;
  }
  .pulls [part~='picture'].held {
    cursor: grabbing;
  }
  [part~='stage'].zoomed {
    overflow: clip;
    cursor: grab;
  }
  [part~='stage'].zoomed:active {
    cursor: grabbing;
  }
  [part~='stage'] > * {
    grid-area: 1 / 1;
  }
  [part~='picture'],
  [part~='video'] {
    box-sizing: border-box;
    max-inline-size: 100%;
    max-block-size: 100%;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    animation: bb-lightbox-in var(--bb-dur) var(--bb-ease);
    transition: translate calc(var(--bb-dur) * 0.6) var(--bb-ease-calm);
    user-select: none;
  }
  /* A finger or the mouse holds it. */
  [part~='picture'].held,
  .zoomed [part~='picture'] {
    transition: none;
  }
  [part~='video'] {
    background: black;
  }
  iframe {
    aspect-ratio: 16 / 9;
    inline-size: min(100cqi, 100cqb * 16 / 9);
  }
  /* Still there for the browser, which would not load a hidden one. */
  [part~='picture'].loading,
  [part~='video'].loading {
    opacity: 0;
    animation: none;
  }
  /* transform, as the zoom and the finger use scale and translate. */
  @keyframes bb-lightbox-in {
    from {
      opacity: 0;
      transform: scale(0.96);
    }
  }
  .next.ready {
    animation-name: bb-lightbox-next;
  }
  .back.ready {
    animation-name: bb-lightbox-back;
  }
  :host(:dir(rtl)) .next.ready {
    animation-name: bb-lightbox-back;
  }
  :host(:dir(rtl)) .back.ready {
    animation-name: bb-lightbox-next;
  }
  @keyframes bb-lightbox-next {
    from {
      opacity: 0;
      transform: translateX(calc(var(--bb-distance) * 12));
    }
  }
  @keyframes bb-lightbox-back {
    from {
      opacity: 0;
      transform: translateX(calc(var(--bb-distance) * -12));
    }
  }
  bb-loading-dots {
    color: white;
  }

  .failed,
  [part~='caption'] {
    margin: 0;
    max-inline-size: 60ch;
    color: white;
    font: var(--bb-text-body);
    text-align: center;
    overflow-wrap: anywhere;
  }
  [part~='caption'] {
    max-block-size: 20dvh;
    overflow: auto;
  }

  [part~='bar'] {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
  }
  [part~='count'] {
    min-inline-size: 4rem;
    color: white;
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  [part~='progress'] {
    position: absolute;
    inset-block-end: calc(var(--bb-space-2) * -1);
    inset-inline: 0;
    block-size: 4px;
    border-radius: var(--bb-radius-pill);
    background: var(--bb-accent);
    transform-origin: left;
    animation: bb-lightbox-time linear both;
  }
  :host(:dir(rtl)) [part~='progress'] {
    transform-origin: right;
  }
  @keyframes bb-lightbox-time {
    from {
      transform: scaleX(0);
    }
  }

  [part~='tools'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    z-index: 1;
    display: flex;
    gap: var(--bb-space-2);
  }
  [part~='panel']:fullscreen [part~='tools'] {
    inset-block-start: var(--bb-space-4);
    inset-inline-start: var(--bb-space-4);
  }
  [part~='panel']:fullscreen [part~='close'] {
    inset-block-start: var(--bb-space-4);
    inset-inline-end: var(--bb-space-4);
  }

  [part~='thumbnails'] {
    display: flex;
    gap: var(--bb-space-2);
    box-sizing: border-box;
    max-inline-size: 100%;
    /* The focus ring and the frame of the current one keep their room. */
    padding: var(--bb-space-2);
    overflow-x: auto;
    scrollbar-width: none;
  }
  [part~='thumbnail'] {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    inline-size: 4rem;
    block-size: 3rem;
    margin: 0;
    padding: 0;
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: white;
    cursor: pointer;
    opacity: 0.6;
    transition: opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  [part~='thumbnail'] > * {
    grid-area: 1 / 1;
  }
  [part~='thumbnail'] img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  [part~='thumbnail'] svg {
    box-sizing: border-box;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    padding: var(--bb-space-1);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-on-pastel);
    fill: currentColor;
  }
  [part~='thumbnail']:is(:hover, [aria-current]) {
    opacity: 1;
  }
  [part~='thumbnail'][aria-current] {
    border-color: white;
    outline: 2px solid var(--bb-accent);
  }
  /* Little height: the picture needs it more. */
  @media (height < 30rem) {
    [part~='thumbnails'] {
      display: none;
    }
  }

  [part~='close'],
  [part~='previous'],
  [part~='next'],
  [part~='tools'] > * {
    display: inline-grid;
    place-items: center;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
    margin: 0;
    padding: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-on-pastel);
    border-radius: var(--bb-radius-pill);
    background: white;
    color: var(--bb-on-pastel);
    cursor: pointer;
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  [part~='close'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 1;
  }
  @media (hover: hover) {
    :is([part~='close'], [part~='previous'], [part~='next'], [part~='tools'] > *):hover:not(
        [aria-disabled='true']
      ) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  :is(
    [part~='close'],
    [part~='previous'],
    [part~='next'],
    [part~='thumbnail'],
    [part~='tools'] > *
  ):focus-visible {
    outline: 3px solid white;
    outline-offset: 3px;
  }
  [aria-disabled='true'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
  :is([part~='previous'], [part~='next'], [part~='tools']) svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  :is([part~='previous'], [part~='next']):dir(rtl) svg {
    scale: -1 1;
  }

  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    [part~='progress'] {
      background: Highlight;
    }
    [part~='thumbnail'][aria-current] {
      border-color: Highlight;
    }
  }
`;

import { css } from 'lit';

/**
 * The popover list of bb-select and bb-combobox: the part `listbox`, placed at the element with
 * `anchor-name: --bb-list-anchor` in the same shadow root.
 */
export const listStyles = css`
  /* The list: closed state is the exit (opacity and a 4px step back). */
  [part~='listbox'] {
    position: fixed;
    inset: auto;
    margin: 6px 0;
    overflow: auto;
    overscroll-behavior: contain;
    box-sizing: border-box;
    max-block-size: min(20rem, 50vh);
    padding: var(--bb-space-1);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
    --_dy: -4px;
    opacity: 0;
    translate: 0 var(--_dy);
    clip-path: inset(-24px);
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      translate calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  :host([data-side='top']) [part~='listbox'] {
    --_dy: 4px;
  }
  :host(:not([data-anchor='js'])) [part~='listbox'] {
    position-anchor: --bb-list-anchor;
    position-area: bottom span-right;
    min-inline-size: anchor-size(width);
  }
  :host([placement='bottom-end']:not([data-anchor='js'])) [part~='listbox'] {
    position-area: bottom span-left;
  }
  :host([placement='top-start']:not([data-anchor='js'])) [part~='listbox'] {
    position-area: top span-right;
  }
  :host([placement='top-end']:not([data-anchor='js'])) [part~='listbox'] {
    position-area: top span-left;
  }
  :host([data-anchor='js']) [part~='listbox'] {
    margin: 0;
    visibility: hidden;
  }
  :host([data-anchor='js'][data-positioned]) [part~='listbox'] {
    visibility: visible;
  }

  /* Open: unfolds from the trigger edge (clip-path inset plus a scale-y of .95 to 1). */
  [part~='listbox']:popover-open {
    opacity: 1;
    translate: 0 0;
    transform-origin: 50% 0;
    transition:
      opacity calc(var(--bb-dur) * 0.8) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.8) var(--bb-ease),
      scale calc(var(--bb-dur) * 0.8) var(--bb-ease),
      /* WebKit never finishes a clip-path transition of a few hundredths of a millisecond, which is
         what forced reduced motion sets: the list would stay clipped away. Below 0.12ms there is none. */
      clip-path calc(var(--bb-dur) * 0.8 - 120ms / 1000) var(--bb-ease),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  :host([data-side='top']) [part~='listbox']:popover-open {
    transform-origin: 50% 100%;
  }
  @media (prefers-reduced-motion: no-preference) {
    @starting-style {
      [part~='listbox']:popover-open {
        opacity: 0;
        scale: 1 0.95;
        clip-path: inset(-24px -24px 100% -24px);
      }
      :host([data-side='top']) [part~='listbox']:popover-open {
        clip-path: inset(100% -24px -24px -24px);
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    @starting-style {
      [part~='listbox']:popover-open {
        opacity: 0;
      }
    }
  }
  /* Options stagger in (the index is set by the host, capped at 8). */
  ::slotted(bb-option) {
    transition:
      opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.6) var(--bb-ease);
    transition-delay: calc(min(var(--bb-i, 0), 8) * var(--bb-stagger));
  }
  @media (prefers-reduced-motion: no-preference) {
    @starting-style {
      [part~='listbox']:popover-open ::slotted(bb-option) {
        opacity: 0;
        translate: 0 -4px;
      }
    }
  }

  /* Chosen options that follow each other stay apart. */
  :host([multiple]) ::slotted(bb-option:not(:first-child)) {
    margin-block-start: 2px;
  }

  @media (forced-colors: active) {
    [part~='listbox'] {
      border-color: CanvasText;
      background: Canvas;
    }
  }
`;

import { css } from 'lit';

/**
 * On top of the bb-input styles (label, texts, error). The native input lies over the whole area,
 * transparent: a click, a tap and the keyboard work without script.
 */
export const styles = css`
  :host {
    inline-size: 24rem;
  }
  [part~='field'] {
    position: relative;
    flex-direction: column;
    justify-content: center;
    gap: var(--bb-space-3);
    padding: var(--bb-space-5) var(--bb-space-4);
    border-style: dashed;
    border-radius: var(--bb-radius-lg);
    box-shadow: none;
    text-align: center;
  }
  [part~='input'] {
    position: absolute;
    inset: 0;
    block-size: 100%;
    opacity: 0;
    cursor: pointer;
  }
  [part~='icon'] {
    display: grid;
    place-items: center;
    inline-size: 3rem;
    block-size: 3rem;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  [part~='icon'] svg {
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }
  @media (hover: hover) {
    :host(:not([disabled])) [part~='field']:hover [part~='icon'] {
      translate: 0 -2px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  :host([data-dragging]) [part~='field'] {
    border-style: solid;
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    box-shadow: var(--bb-shadow-hover);
    translate: 0 -1px;
  }
  :host([data-dragging]) [part~='icon'] {
    translate: 0 calc(var(--bb-distance) * -0.5);
    box-shadow: var(--bb-shadow-hover);
  }

  [part~='list'] {
    display: grid;
    gap: var(--bb-space-2);
    margin: var(--bb-space-3) 0 0;
    padding: 0;
    /* Not none: Safari would stop reading it as a list. */
    list-style-type: '';
  }
  [part~='file'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-inline-size: 0;
    padding: var(--bb-space-1) var(--bb-space-2) var(--bb-space-1) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    animation: pop var(--bb-dur) var(--bb-ease);
  }
  [part~='file'] svg {
    flex: none;
  }
  /* The end of a long name stays: it tells the type. */
  .name {
    flex: 1;
    display: flex;
    min-inline-size: 0;
    white-space: pre;
  }
  .stem {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .size {
    flex: none;
    color: var(--bb-ink-2);
    font-size: 0.875em;
    font-variant-numeric: tabular-nums;
  }
  [part~='remove'] {
    flex: none;
    display: inline-grid;
    place-items: center;
    inline-size: 32px;
    block-size: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  [part~='remove']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 0;
  }
  @media (hover: hover) {
    [part~='remove']:hover:not(:disabled) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  @media (pointer: coarse) {
    [part~='remove'] {
      inline-size: 40px;
      block-size: 40px;
    }
  }
  .status {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

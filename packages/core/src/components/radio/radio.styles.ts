import { css } from 'lit';

export const styles = css`
  :host {
    --_size: var(--bb-radio-size, 26px);
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-3);
    font: var(--bb-text-body);
    color: var(--bb-ink);
    cursor: pointer;
  }
  :host(:focus-visible) {
    outline: none;
  }
  :host(:focus-visible) [part~='control'] {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }

  /* The brand-book control is 26px (between --bb-space-* steps); override with --bb-radio-size. */
  [part~='control'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: var(--_size);
    block-size: var(--_size);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-bg);
    box-shadow: var(--bb-shadow-small);
    transition:
      background-color 120ms var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  [part~='dot'] {
    inline-size: 50%;
    block-size: 50%;
    border-radius: 50%;
    background: var(--bb-on-accent);
    scale: 0;
    /* Leaving: the old dot shrinks calmly, without overshoot. */
    transition: scale calc(var(--bb-dur) * 0.5) var(--bb-ease-calm);
  }
  :host([checked]) [part~='control'] {
    background: var(--bb-accent);
  }
  /* Arriving: the mechanical curve overshoots, which is the pop. */
  :host([checked]) [part~='dot'] {
    scale: 1;
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  @media (hover: hover) {
    :host(:hover:not(:active, [disabled], [aria-disabled='true'])) [part~='control'] {
      box-shadow: var(--bb-shadow-hover);
    }
  }
  :host(:active:not([aria-disabled='true'])) [part~='control'] {
    translate: 2px 2px;
    box-shadow: 0 0 0 var(--bb-line);
    transition-duration: 120ms, var(--bb-dur-press), var(--bb-dur-press);
  }
  :host([aria-disabled='true']) {
    cursor: not-allowed;
    opacity: 0.45;
  }
  :host([aria-disabled='true']) [part~='control'] {
    translate: none;
    transition: none;
  }
  @media (forced-colors: active) {
    [part~='control'] {
      border-color: CanvasText;
    }
    [part~='dot'] {
      background: HighlightText;
    }
    :host([checked]) [part~='control'] {
      background: Highlight;
    }
  }
`;

export const groupStyles = css`
  :host {
    display: block;
  }
  [part~='label'] {
    display: block;
    margin-block-end: var(--bb-space-2);
    font: var(--bb-text-label);
    color: var(--bb-ink);
  }
  [part~='items'] {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--bb-space-3);
  }
  :host([orientation='horizontal']) [part~='items'] {
    flex-direction: row;
    flex-wrap: wrap;
    gap: var(--bb-space-3) var(--bb-space-5);
  }
`;

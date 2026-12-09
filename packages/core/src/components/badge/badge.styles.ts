import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    vertical-align: middle;
  }
  /* Accent override: the global \`accent\` attribute picks a pastel, like data-accent upstream. */
  :host([accent='lilac']) {
    --bb-accent: var(--bb-lilac);
  }
  :host([accent='mint']) {
    --bb-accent: var(--bb-mint);
  }
  :host([accent='peach']) {
    --bb-accent: var(--bb-peach);
  }
  :host([accent='sky']) {
    --bb-accent: var(--bb-sky);
  }
  :host([accent='butter']) {
    --bb-accent: var(--bb-butter);
  }
  :host([accent='pink']) {
    --bb-accent: var(--bb-pink);
  }
  [part~='base'] {
    /* 12px type and 3/10px padding sit between the --bb-space-* steps, so they stay local. */
    --_bg: var(--bb-badge-bg, var(--bb-accent));
    --_fg: var(--bb-on-accent);
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-2);
    padding-block: 3px;
    padding-inline: 10px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--_bg);
    color: var(--_fg);
    font: var(--bb-text-label);
    font-size: 12px;
    line-height: 1.2;
    letter-spacing: var(--bb-tracking-label);
    white-space: nowrap;
  }
  :host([size='sm']) [part~='base'] {
    padding-block: 1px;
    padding-inline: var(--bb-space-2);
    font-size: 11px;
  }
  :host([variant='neutral']) [part~='base'] {
    --_bg: var(--bb-badge-bg, var(--bb-surface));
    --_fg: var(--bb-ink);
  }
  :host([variant='info']) [part~='base'] {
    --_bg: var(--bb-badge-bg, var(--bb-sky));
    --_fg: var(--bb-on-pastel);
  }
  :host([variant='success']) [part~='base'] {
    --_bg: var(--bb-badge-bg, var(--bb-mint));
    --_fg: var(--bb-on-pastel);
  }
  :host([variant='warning']) [part~='base'] {
    --_bg: var(--bb-badge-bg, var(--bb-butter));
    --_fg: var(--bb-on-pastel);
  }
  :host([variant='error']) [part~='base'] {
    --_bg: var(--bb-badge-bg, var(--bb-pink));
    --_fg: var(--bb-on-pastel);
  }
  [part~='dot'] {
    position: relative;
    flex: none;
    inline-size: 8px;
    block-size: 8px;
    border-radius: 50%;
    background: currentColor;
  }
  :host([pulse]) [part~='dot']::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: var(--bb-line-width, 2px) solid currentColor;
    animation: bb-badge-pulse calc(var(--bb-dur) * 4) var(--bb-ease-calm) infinite;
  }
  @keyframes bb-badge-pulse {
    from {
      scale: 1;
      opacity: 0.8;
    }
    to {
      scale: 2.4;
      opacity: 0;
    }
  }
  @keyframes bb-badge-pop {
    50% {
      scale: 1.12;
    }
  }
  [part~='base'][data-popping] {
    animation: bb-badge-pop var(--bb-dur) var(--bb-ease);
  }
  @media (prefers-reduced-motion: reduce) {
    :host([pulse]) [part~='dot']::after,
    [part~='base'][data-popping] {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    [part~='base'] {
      border-color: CanvasText;
    }
  }
`;

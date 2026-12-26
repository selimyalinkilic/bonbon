import { css } from 'lit';

export const styles = css`
  :host {
    --_w: var(--bb-command-width, 36rem);
  }
  dialog {
    place-items: start center;
    padding-block-start: 12vh;
  }
  [part~='panel'] {
    overflow: hidden;
  }
  [part~='search'] {
    flex: none;
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
    padding-inline: var(--bb-space-4);
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  [part~='search'] svg {
    flex: none;
    inline-size: 20px;
    block-size: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  [part~='input'] {
    flex: 1;
    min-inline-size: 0;
    block-size: 60px;
    padding: 0;
    border: 0;
    outline: none;
    background: none;
    color: inherit;
    font: var(--bb-text-body);
    font-size: 18px;
  }
  [part~='input']::placeholder {
    color: var(--bb-ink-2);
    opacity: 1;
  }
  [part~='list'] {
    overflow: auto;
    overscroll-behavior: contain;
    max-block-size: min(24rem, 55vh);
    padding: var(--bb-space-2);
    scroll-padding: var(--bb-space-6) var(--bb-space-2);
  }
  .group {
    padding: var(--bb-space-2) var(--bb-space-3) var(--bb-space-1);
    color: var(--bb-ink-2);
    font: var(--bb-text-label);
    font-size: 12px;
  }
  [part~='item'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
    min-block-size: 44px;
    padding: var(--bb-space-1) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-md);
    font: var(--bb-text-body);
    cursor: pointer;
  }
  [part~='item'][aria-selected='true'] {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  [part~='item'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .icon {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 20px;
  }
  .icon > * {
    max-inline-size: 20px;
    max-block-size: 20px;
  }
  .text {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .empty {
    padding: var(--bb-space-5);
    color: var(--bb-ink-2);
    font: var(--bb-text-body);
    text-align: center;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (width < 480px) {
    dialog {
      padding-block-start: var(--bb-space-3);
    }
  }
  @media (forced-colors: active) {
    [part~='item'][aria-selected='true'] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
`;

import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-inline-size: 0;
    max-inline-size: 100%;
    color: var(--bb-ink);
  }
  .base {
    position: relative;
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
  }
  [part~='label'] {
    display: flex;
    align-items: center;
    min-block-size: 3.25rem;
    padding: var(--bb-space-1) var(--bb-space-4);
    /* Room for the button. */
    padding-inline-end: 3.5rem;
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    font: var(--bb-text-label);
    overflow-wrap: anywhere;
  }
  [part~='code'] {
    max-block-size: var(--bb-code-max-block-size, none);
    margin: 0;
    padding-block: var(--bb-space-4);
    overflow: auto;
    /* Code reads from left to right on every page. */
    direction: ltr;
    font: var(--bb-text-code);
    line-height: 1.6;
    text-align: left;
    white-space: pre;
    tab-size: 2;
    counter-reset: line;
  }
  [part~='code']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: -5px;
    border-radius: var(--bb-radius-md);
  }
  code {
    display: block;
    /* As wide as the longest line, so that a marked one is marked to its end. */
    inline-size: max-content;
    min-inline-size: 100%;
    box-sizing: border-box;
    font: inherit;
  }
  slot {
    display: block;
    padding-inline: var(--bb-space-4);
  }
  ::slotted(pre) {
    margin: 0 !important;
    font: inherit !important;
  }
  .line {
    display: block;
    padding-inline: var(--bb-space-4);
    border-inline-start: 4px solid transparent;
    counter-increment: line;
  }
  .line:first-child {
    padding-inline-end: 3.5rem;
  }
  .line[data-marked] {
    border-color: var(--bb-line);
    background: color-mix(in srgb, var(--bb-accent) 20%, transparent);
  }
  :host([wrap]) code {
    inline-size: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  :host([lines]) .line::before {
    content: counter(line);
    display: inline-block;
    min-inline-size: 2ch;
    margin-inline-end: var(--bb-space-4);
    color: var(--bb-ink-2);
    text-align: end;
    user-select: none;
  }
  /* From the ink of the theme: dark colors on light, light ones on dark. */
  .comment {
    color: var(--bb-ink-2);
    font-style: italic;
  }
  .keyword {
    color: oklch(from var(--bb-ink) calc(l * 0.6 + 0.28) 0.17 300);
    font-weight: 600;
  }
  .string {
    color: oklch(from var(--bb-ink) calc(l * 0.6 + 0.28) 0.11 155);
  }
  .number {
    color: oklch(from var(--bb-ink) calc(l * 0.6 + 0.28) 0.13 45);
  }
  .name {
    color: oklch(from var(--bb-ink) calc(l * 0.6 + 0.28) 0.13 250);
  }
  [part~='copy'] {
    position: absolute;
    inset-block-start: var(--bb-space-1);
    inset-inline-end: var(--bb-space-1);
  }
  @media (forced-colors: active) {
    .line[data-marked] {
      border-color: Highlight;
    }
  }
`;

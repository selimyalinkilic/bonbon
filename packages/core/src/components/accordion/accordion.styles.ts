import { css } from 'lit';

export const groupStyles = css`
  :host {
    display: block;
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--bb-space-3);
  }
`;

export const itemStyles = css`
  :host {
    display: block;
  }
  [part~='details'] {
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-md) * var(--bb-radius-scale));
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-small);
  }
  [part~='summary'] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--bb-space-3);
    min-block-size: 24px;
    padding-block: 14px; /* between --bb-space-3 and -4, as in the brand book */
    padding-inline: var(--bb-accordion-padding-inline, var(--bb-space-4));
    list-style: none;
    cursor: pointer;
    font: var(--bb-text-label);
    font-size: 15px;
    line-height: 22px;
  }
  [part~='summary']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }
  [part~='heading'] {
    display: block;
    flex: 1;
    margin: 0;
    font: inherit;
  }
  [part~='indicator'] {
    display: inline-flex;
    flex: none;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  [part~='details'][open] [part~='indicator'] {
    rotate: 135deg;
  }
  [part~='content'] {
    padding-inline: var(--bb-accordion-padding-inline, var(--bb-space-4));
    padding-block-end: var(--bb-space-4);
    color: var(--bb-ink-2);
    font: var(--bb-text-body);
    max-inline-size: 56ch;
    opacity: 0;
    translate: 0 4px;
    transition:
      opacity var(--bb-dur-fade) var(--bb-ease-exit) calc(var(--bb-dur) * 0.15),
      translate var(--bb-dur) var(--bb-ease) calc(var(--bb-dur) * 0.15);
  }
  [part~='details'][open] [part~='content'] {
    opacity: 1;
    translate: 0 0;
  }
  @starting-style {
    [part~='details'][open] [part~='content'] {
      opacity: 0;
      translate: 0 4px;
    }
  }
  :host([disabled]) [part~='details'] {
    opacity: 0.45;
  }
  :host([disabled]) [part~='summary'] {
    cursor: not-allowed;
  }
`;

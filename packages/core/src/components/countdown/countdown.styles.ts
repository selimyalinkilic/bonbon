import { css } from 'lit';

import { srOnly } from '../../styles/sr-only.js';

export const styles = css`
  :host {
    --_font: 2rem;
    display: inline-block;
    max-inline-size: 100%;
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  :host([size='sm']) {
    --_font: 1.25rem;
  }
  :host([size='lg']) {
    --_font: 3rem;
  }
  [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
  }
  [part~='base'][hidden] {
    display: none;
  }
  [part~='unit'] {
    display: grid;
    justify-items: center;
    gap: var(--bb-space-1);
  }
  [part~='number'] {
    display: flex;
    justify-content: center;
    /* Digits read from left to right in every language. */
    direction: ltr;
    box-sizing: border-box;
    min-inline-size: 2.1em;
    padding: 0.2em 0.35em;
    overflow: hidden;
    overflow: clip;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    font: var(--bb-text-title);
    /* Four units stay in one line on a phone. */
    font-size: var(--bb-countdown-size, min(var(--_font), 7.5vw));
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }
  /* Two names of the same thing: with every change the other one, so that it starts anew. */
  .even {
    animation: bb-countdown-even calc(var(--bb-dur) * 0.8) var(--bb-ease);
  }
  .odd {
    animation: bb-countdown-odd calc(var(--bb-dur) * 0.8) var(--bb-ease);
  }
  @keyframes bb-countdown-even {
    from {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * -1);
    }
  }
  @keyframes bb-countdown-odd {
    from {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * -1);
    }
  }
  [part~='name'] {
    color: var(--bb-ink-2);
    font-size: 0.875rem;
  }
  .sr {
    ${srOnly}
  }
`;

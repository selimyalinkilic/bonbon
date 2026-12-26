import { css } from 'lit';

/** On top of the bb-input styles. */
export const styles = css`
  [part~='input'] {
    font-variant-numeric: tabular-nums;
  }
  :host([format='expiry']),
  :host([format='cvc']) {
    inline-size: 9rem;
  }
  [part~='brand'] {
    flex: none;
    padding: 0.1em 0.6em;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
    font-size: 12px;
    animation: pop var(--bb-dur) var(--bb-ease);
  }
`;

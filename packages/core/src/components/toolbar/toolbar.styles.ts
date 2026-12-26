import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    max-inline-size: 100%;
    color: var(--bb-ink);
  }
  [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-2);
    padding: var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  :host([orientation='vertical']) [part~='base'] {
    flex-direction: column;
    align-items: stretch;
  }
  :host([plain]) [part~='base'] {
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
  }
  ::slotted(bb-divider) {
    align-self: stretch;
  }
`;

export const groupStyles = css`
  :host {
    display: inline-block;
  }
  [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
  }
  :host([orientation='vertical']) [part~='base'] {
    flex-direction: column;
  }
`;

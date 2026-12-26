import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
  }
  [part~='base'] {
    --_disc: 72px;
    display: grid;
    justify-items: center;
    padding: var(--bb-space-6);
    color: var(--bb-ink);
    text-align: center;
  }
  :host([size='sm']) [part~='base'] {
    --_disc: 48px;
    padding: var(--bb-space-4);
  }
  :host([size='lg']) [part~='base'] {
    --_disc: 104px;
    padding-block: var(--bb-space-7);
  }
  :host([framed]) [part~='base'] {
    border: var(--bb-line-width, 2px) dashed var(--bb-line);
    border-radius: var(--bb-radius-lg);
  }
  [part~='picture'] {
    margin-block-end: var(--bb-space-4);
  }
  .disc {
    display: grid;
    place-items: center;
    inline-size: var(--_disc);
    block-size: var(--_disc);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-rest);
  }
  svg {
    inline-size: 50%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  [part~='heading'] {
    font: var(--bb-text-title);
    text-wrap: balance;
  }
  [part~='heading'] ::slotted(*) {
    margin: 0;
    font: inherit;
  }
  :host([size='sm']) [part~='heading'] {
    font: var(--bb-text-label);
  }
  [part~='text'] {
    max-inline-size: 26rem;
    margin-block-start: var(--bb-space-2);
    font: var(--bb-text-body);
    color: var(--bb-ink-2);
    text-wrap: balance;
  }
  [part~='actions'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--bb-space-4) var(--bb-space-3);
  }
  /* An empty first line: the gap below it is only there when there are buttons. */
  [part~='actions']::before {
    content: '';
    flex: 0 0 100%;
  }
`;

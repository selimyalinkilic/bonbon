import { css } from 'lit';

export const fieldStyles = css`
  h3,
  p {
    margin: 0;
  }
  h3 {
    font: var(--bb-text-title, var(--bb-text-body));
    font-weight: 700;
    font-size: 1.25rem;
  }
  .heading {
    display: grid;
    gap: var(--bb-space-1);
    overflow-wrap: anywhere;
  }
  .with-help {
    display: grid;
    gap: var(--bb-space-2);
    justify-items: start;
  }
  /* One edge for all; a number and a date are short. */
  bb-input,
  bb-textarea,
  bb-select {
    inline-size: 100%;
  }
  bb-field-group::part(label) {
    font-size: 1em;
  }
  .help {
    font-size: 0.875rem;
    color: var(--bb-ink-2);
  }
  .error {
    font-size: 0.875rem;
    font-weight: 600;
  }
  /* Not by color alone, and nothing for a screen reader to read. */
  .error::before {
    content: '\\26a0\\fe0e ' / '';
  }
`;

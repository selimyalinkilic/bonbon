import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
  }
  [part~='base'] {
    min-inline-size: 0;
    color: var(--bb-ink);
  }
  :host([framed]) [part~='base'] {
    padding: var(--bb-space-5);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    background: var(--bb-surface);
  }
  .head {
    margin-block-end: var(--bb-space-3);
  }
  [part~='label'] {
    font: var(--bb-text-label);
    font-size: 1.1em;
  }
  :host([framed]) [part~='label'] {
    font: var(--bb-text-title);
  }
  [part~='description'] {
    font: var(--bb-text-body);
    color: var(--bb-ink-2);
  }
  [part~='fields'] {
    --_gap: var(--bb-space-4);
    --_columns: 1;
    display: grid;
    /* As many columns as asked for, fewer where one would be narrower than the minimum. */
    grid-template-columns: repeat(
      auto-fill,
      minmax(
        min(
          100%,
          max(
            var(--bb-field-group-min, 12rem),
            (100% - (var(--_columns) - 1) * var(--_gap)) / var(--_columns)
          )
        ),
        1fr
      )
    );
    gap: var(--_gap);
  }
  :host([columns='2']) [part~='fields'] {
    --_columns: 2;
  }
  :host([columns='3']) [part~='fields'] {
    --_columns: 3;
  }
  :host([columns='4']) [part~='fields'] {
    --_columns: 4;
  }
  ::slotted(*) {
    /* A field has a width of its own; here it fills its column. */
    inline-size: auto;
    min-inline-size: 0;
  }
  .message {
    display: block;
    margin-block-start: var(--bb-space-3);
    padding: var(--bb-space-2) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-pink);
    color: var(--bb-on-pastel);
    font: var(--bb-text-label);
    animation: slide var(--bb-dur) var(--bb-ease);
  }
  @keyframes slide {
    from {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * -1);
    }
  }
`;

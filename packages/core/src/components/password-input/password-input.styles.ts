import { css } from 'lit';

/** On top of the bb-input styles. */
export const styles = css`
  .caps-watch {
    display: contents;
  }
  [part~='caps'] {
    flex: none;
    padding: 0.1em 0.6em;
    border-radius: var(--bb-radius-pill);
    background: var(--bb-butter);
    color: var(--bb-on-pastel);
    font: var(--bb-text-label);
    font-size: 12px;
    animation: pop var(--bb-dur) var(--bb-ease);
  }
  [part~='strength'] {
    display: grid;
    grid-template-columns: repeat(4, 1fr) auto;
    align-items: center;
    gap: var(--bb-space-1);
    padding-block-start: var(--bb-space-2);
    font: var(--bb-text-label);
    font-size: 12px;
  }
  .level {
    min-inline-size: 3.5rem;
    text-align: end;
  }
  .bar {
    block-size: 10px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: linear-gradient(var(--_tone) 0 0) 0 0 / 0% 100% no-repeat var(--bb-surface);
    transition: background-size var(--bb-dur) var(--bb-ease-calm);
  }
  .bar[data-on] {
    background-size: 100% 100%;
  }
  [part~='strength'] {
    --_tone: var(--bb-pink);
  }
  [part~='strength'][data-level='2'] {
    --_tone: var(--bb-butter);
  }
  [part~='strength'][data-level='3'] {
    --_tone: var(--bb-sky);
  }
  [part~='strength'][data-level='4'] {
    --_tone: var(--bb-mint);
  }
  [part~='rules'] {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: var(--bb-space-2) 0 0;
    list-style-type: '';
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  [part~='rules'] li {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
  }
  [part~='rules'] li[data-met] {
    color: var(--bb-ink);
  }
  [part~='rules'] svg {
    flex: none;
    inline-size: 16px;
    block-size: 16px;
    padding: 1px;
    border: 1.5px solid currentColor;
    border-radius: 50%;
  }
  [part~='rules'] path {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    stroke-width: 4;
    transition: stroke-dashoffset var(--bb-dur) var(--bb-ease-calm);
  }
  [part~='rules'] [data-met] svg {
    background: var(--bb-mint);
    color: var(--bb-on-pastel);
  }
  [part~='rules'] [data-met] path {
    stroke-dashoffset: 0;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    .bar[data-on] {
      forced-color-adjust: none;
      background: CanvasText;
    }
  }
`;

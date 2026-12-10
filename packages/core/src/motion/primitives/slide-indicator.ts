import { css } from 'lit';

/** Moving pill of Segmented and Tabs. `placeIndicator()` sets `--bb-indicator-x/-w`. */
export const slideIndicator = css`
  [part~='indicator'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: var(--bb-indicator-w, 0);
    translate: var(--bb-indicator-x, 0) 0;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      inline-size var(--bb-dur) var(--bb-ease);
  }
`;

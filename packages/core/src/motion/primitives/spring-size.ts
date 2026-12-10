import { css } from 'lit';

/**
 * Height animation to `auto` (class `spring-size`, open with `[data-open]`; or `details` via
 * `::details-content`). Engines without `interpolate-size` open instantly.
 */
export const springSize = css`
  .spring-size {
    interpolate-size: allow-keywords;
    block-size: 0;
    overflow: clip;
    transition: block-size var(--bb-dur) var(--bb-ease);
  }
  .spring-size[data-open] {
    block-size: auto;
  }
  details {
    interpolate-size: allow-keywords;
  }
  details::details-content {
    block-size: 0;
    overflow: clip;
    transition:
      block-size var(--bb-dur) var(--bb-ease),
      content-visibility var(--bb-dur) allow-discrete;
  }
  details[open]::details-content {
    block-size: auto;
  }
`;

import { css } from 'lit';

/** The look of a text, the same in the editor and in the viewer. */
export const textStyles = css`
  .text {
    font: var(--bb-text-body);
    color: var(--bb-ink);
    overflow-wrap: anywhere;
  }
  .text > :first-child {
    margin-block-start: 0;
  }
  .text > :last-child {
    margin-block-end: 0;
  }
  p,
  ul,
  ol,
  pre,
  blockquote {
    margin-block: 0 var(--bb-space-3);
  }
  li > p,
  li > ul,
  li > ol {
    margin-block-end: var(--bb-space-1);
  }
  ul,
  ol {
    padding-inline-start: var(--bb-space-5);
  }
  h2,
  h3 {
    margin-block: var(--bb-space-5) var(--bb-space-2);
    font: var(--bb-text-title);
    letter-spacing: var(--bb-tracking-title);
  }
  h3 {
    font-size: 1.15em;
  }
  blockquote {
    margin-inline: 0;
    padding: var(--bb-space-2) var(--bb-space-4);
    border-inline-start: 6px solid var(--bb-accent);
    border-radius: var(--bb-radius-sm);
    background: color-mix(in srgb, var(--bb-accent) 18%, transparent);
  }
  blockquote > :last-child {
    margin-block-end: 0;
  }
  code {
    padding: 0.1em 0.35em;
    border-radius: var(--bb-radius-sm);
    background: color-mix(in srgb, var(--bb-ink) 10%, transparent);
    font: var(--bb-text-code);
  }
  pre {
    padding: var(--bb-space-3) var(--bb-space-4);
    overflow-x: auto;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-bg);
  }
  pre code {
    padding: 0;
    background: none;
    white-space: pre-wrap;
  }
  a {
    color: inherit;
    text-decoration: underline 2px var(--bb-accent);
    text-underline-offset: 3px;
  }
  img {
    display: block;
    max-inline-size: 100%;
    block-size: auto;
    margin-block: 0 var(--bb-space-3);
    border-radius: var(--bb-radius-md);
  }
  .scroll {
    margin-block: 0 var(--bb-space-3);
    overflow-x: auto;
  }
  table {
    inline-size: 100%;
    border-collapse: collapse;
  }
  th,
  td {
    position: relative;
    min-inline-size: 5rem;
    padding: var(--bb-space-2) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    text-align: start;
    vertical-align: top;
  }
  th {
    background: color-mix(in srgb, var(--bb-accent) 25%, transparent);
  }
  :is(th, td) > :last-child {
    margin-block-end: 0;
  }
  hr {
    margin-block: var(--bb-space-5);
    border: 0;
    border-block-start: var(--bb-line-width, 2px) dashed var(--bb-line);
  }
`;

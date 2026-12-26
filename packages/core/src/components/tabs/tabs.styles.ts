import { css } from 'lit';

import { slideIndicator } from '../../motion/primitives/slide-indicator.js';

export const styles = css`
  :host {
    display: block;
  }
  :host([orientation='vertical']) {
    display: flex;
    align-items: flex-start;
    gap: var(--bb-space-4);
  }
  [part~='tablist'] {
    position: relative;
    display: flex;
    flex-wrap: nowrap;
    gap: var(--bb-space-1);
    margin-block-end: var(--bb-space-4);
    max-inline-size: 100%;
  }
  /* More tabs than fit: the row scrolls, not the page. The padding keeps the focus ring and the
     shadow, which a scrolling box would cut off. */
  [part~='tablist'].scrolls {
    --_room: 6px;
    margin-block: calc(var(--_room) * -1) calc(var(--bb-space-4) - var(--_room));
    padding: var(--_room);
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scrollbar-width: thin;
  }
  .scrolls [part~='indicator'] {
    inset-block: var(--_room);
  }
  :host([orientation='vertical']) [part~='tablist'] {
    flex: none;
    flex-direction: column;
    margin-block-end: 0;
  }
  /* The pastel pill; it slides and resizes under the selected tab. */
  [part~='indicator'] {
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-accent);
    box-shadow: var(--bb-shadow-small);
    pointer-events: none;
  }
  :host([orientation='vertical']) [part~='indicator'] {
    inset-block: 0 auto;
    inline-size: 100%;
    block-size: var(--bb-indicator-h, 0);
    translate: 0 var(--bb-indicator-y, 0);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      block-size var(--bb-dur) var(--bb-ease);
  }
  :host(:not([data-ready])) [part~='indicator'] {
    transition: none;
  }
  /* Hidden until it has been placed under the selected tab. */
  :host(:not([data-ready])) [part~='indicator'] {
    opacity: 0;
  }
  /* Until the pill is placed there is nothing accent-coloured under the active tab, so its
     on-accent ink would sit on the page: keep the plain ink for that first frame. A rule from
     the group's scope wins over the tab's own :host rule. */
  :host(:not([data-ready])) ::slotted([data-state='active']) {
    color: var(--bb-ink);
  }
  slot {
    display: contents;
  }
  @media (forced-colors: active) {
    [part~='indicator'] {
      border-color: Highlight;
    }
  }
`;

export const allStyles = [slideIndicator, styles];

export const tabStyles = css`
  :host {
    position: relative;
    display: block;
    cursor: pointer;
    border-radius: var(--bb-radius-md);
    font: var(--bb-text-label);
    color: var(--bb-ink-2);
    white-space: nowrap;
    transition: color calc(var(--bb-dur) * 0.3) var(--bb-ease-calm);
  }
  :host(:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }
  [part~='tab'] {
    display: block;
    /* Brand-book metrics between --bb-space-* steps; override with --bb-tab-padding-*. */
    padding: var(--bb-tab-padding-block, 9px) var(--bb-tab-padding-inline, 16px);
  }
  :host([data-state='active']) {
    /* The indicator behind the active tab is an accent pill: use the on-accent ink. */
    color: var(--bb-on-accent);
  }
  @media (hover: hover) {
    :host(:hover:not([aria-disabled='true'], [data-state='active'])) {
      color: var(--bb-ink);
    }
  }
  :host([aria-disabled='true']) {
    cursor: not-allowed;
    opacity: 0.45;
  }
`;

export const panelStyles = css`
  :host {
    display: block;
    flex: 1 1 0;
    min-inline-size: 0;
    opacity: 1;
    translate: 0 0;
    /* Arriving: fade in and travel 6px from the direction of the move. */
    transition:
      opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-calm),
      translate var(--bb-dur) var(--bb-ease),
      display calc(var(--bb-dur) * 0.3) allow-discrete;
  }
  /* Leaving: the old panel fades out quickly, then drops out of the layout. */
  :host(:not([active])) {
    display: none;
    opacity: 0;
    transition:
      opacity calc(var(--bb-dur) * 0.3) var(--bb-ease-calm),
      display calc(var(--bb-dur) * 0.3) allow-discrete;
  }
  @starting-style {
    :host([active]) {
      opacity: 0;
      translate: var(--_travel, 6px 0);
    }
  }
  :host(:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
    border-radius: var(--bb-radius-sm);
  }
`;

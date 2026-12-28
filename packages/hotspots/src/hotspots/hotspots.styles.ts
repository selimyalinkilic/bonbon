import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    /* A picture in percent gives no width of its own, which a flex box around it would ask for. */
    inline-size: 100%;
    min-inline-size: 0;
  }
  [part~='base'] {
    position: relative;
  }
  /* The picture fills the width, so that the points and the picture share one box. */
  ::slotted(:is(img, picture)) {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    margin: 0 !important;
    border-radius: var(--bb-hotspots-radius, var(--bb-radius-md));
  }
  ::slotted(img) {
    block-size: auto;
  }
  :host([placing]) {
    cursor: crosshair;
  }
  :host([placing]) ::slotted(img) {
    user-select: none;
  }
  /* What is dragged here is the point, not the page. */
  :host([placing]) ::slotted(bb-hotspot) {
    --_point-cursor: grab;
    touch-action: none;
  }
  [part~='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

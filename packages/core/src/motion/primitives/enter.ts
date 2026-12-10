import { css } from 'lit';

/** `enter="rise|pop|fade|slide-<dir>"` on the host: runs on first render and on insertion. */
export const enter = css`
  :host([enter]) {
    transition:
      opacity var(--bb-dur-fade) var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease);
  }
  @starting-style {
    :host([enter='rise']) {
      opacity: 0;
      translate: 0 var(--bb-distance);
    }
    :host([enter='pop']) {
      opacity: 0;
      scale: 0.6;
    }
    :host([enter='fade']) {
      opacity: 0;
    }
    :host([enter='slide-up']) {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * 2);
    }
    :host([enter='slide-down']) {
      opacity: 0;
      translate: 0 calc(var(--bb-distance) * -2);
    }
    :host([enter='slide-left']) {
      opacity: 0;
      translate: calc(var(--bb-distance) * 2) 0;
    }
    :host([enter='slide-right']) {
      opacity: 0;
      translate: calc(var(--bb-distance) * -2) 0;
    }
  }
`;

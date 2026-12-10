import { css, isServer, LitElement, type CSSResultGroup } from 'lit';

import { closestLang, translate, type Strings } from './i18n.js';
import { a11ySheets } from '../styles/a11y/index.js';

/** Host styles shared by every component: box model, focus ring, `hidden`, safe motion defaults. */
export const hostStyles = css`
  :host {
    box-sizing: border-box;
  }
  :host([hidden]) {
    display: none;
  }
  *,
  *::before,
  *::after {
    box-sizing: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--bb-ink, currentColor);
    outline-offset: 2px;
  }
`;

const parseDuration = (value: string): number => {
  const v = value.trim();
  if (v.endsWith('ms')) return parseFloat(v);
  if (v.endsWith('s')) return parseFloat(v) * 1000;
  return Number.NaN;
};

/** Base class of every `bb-*` element. */
export class BonbonElement extends LitElement {
  static override styles: CSSResultGroup = [hostStyles, ...a11ySheets];

  /** Per-component strings, `{ tr: {...}, en: {...} }`. Set by the component. */
  static strings: Strings = {};

  /** Reflect a value from the fixed `data-state` vocabulary onto the host. */
  protected setState(value: string): void {
    if (this.getAttribute('data-state') !== value) this.setAttribute('data-state', value);
  }

  /** `${data-testid}__${part}` for internals; `undefined` when the host has no test id. */
  protected testIdFor(part: string): string | undefined {
    const id = this.getAttribute('data-testid');
    return id ? `${id}__${part}` : undefined;
  }

  /** Look up a built-in string in the language of the closest `lang`. */
  protected t(key: string): string {
    const ctor = this.constructor as typeof BonbonElement;
    return translate(ctor.strings, isServer ? 'tr' : closestLang(this), key);
  }

  /**
   * Set `data-animating` until the promise settles (or a safety timeout of 2x the current
   * `--bb-dur` passes), so tests never hang and `will-change` is only applied while moving.
   */
  protected markAnimating<T>(promise: Promise<T>): Promise<T> {
    if (isServer) return promise;
    this.setAttribute('data-animating', '');
    const dur = parseDuration(getComputedStyle(this).getPropertyValue('--bb-dur'));
    const limit = Math.max(Number.isFinite(dur) ? dur * 2 : 1000, 50);
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      this.removeAttribute('data-animating');
    };
    const timer = setTimeout(finish, limit);
    const settle = (): void => {
      clearTimeout(timer);
      finish();
    };
    promise.then(settle, settle);
    return promise;
  }

  /**
   * Mark `data-animating` while the element's own transitions and animations run, for an
   * open/close or a travelling change whose CSS this element owns. Looks at everything the element
   * owns, shadow root included, after two frames so a state change that was just set has started its
   * transitions. With reduced motion nothing runs, so the attribute is gone within those frames.
   */
  protected trackMotion(): Promise<void> {
    if (isServer) return Promise.resolve();
    const owns = (node: Node | null): boolean => {
      for (let n = node; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) {
        if (n === this) return true;
      }
      return false;
    };
    const run = (async (): Promise<void> => {
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const running = document
        .getAnimations()
        .filter((a) => owns((a.effect as KeyframeEffect | null)?.target ?? null));
      await Promise.allSettled(running.map((a) => a.finished));
    })();
    return this.markAnimating(run);
  }
}

import { html, isServer, type PropertyValues, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { IconName } from '@bonbon-ui/icons/types';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { renderIcon } from '../../internal/icon.js';

import { strings } from './icon.strings.js';
import { styles } from './icon.styles.js';
import { getIconResolver, ICON_ALIASES } from './resolver.js';

export type { IconName };

const PRESETS = new Set(['sm', 'md', 'lg', 'xl']);
const NAME = /^[a-z0-9][a-z0-9-]*$/;
const LENGTH = /^\d*\.?\d+(px|rem|em|ch|vh|vw|%)?$/;
const PRESS_PARENT =
  'button, a[href], [role="button"], [role="switch"], [role="checkbox"], [role="tab"], bb-button';

const toMs = (value: string): number => {
  const v = value.trim();
  if (v.endsWith('ms')) return parseFloat(v);
  if (v.endsWith('s')) return parseFloat(v) * 1000;
  return Number.NaN;
};

/** Sprite results render `<use>`; registry results render the icon body. */
const isSprite = (result: TemplateResult): boolean =>
  result.strings[0]?.startsWith('<use') ?? false;

/**
 * A line icon from `@bonbon-ui/icons`, drawn in `currentColor`. Decorative unless `label` is set.
 *
 * @tag bb-icon
 * @summary Line icon with optional draw, flip, shake, spin, pop and press animations.
 * @state ready | missing
 * @testid-part svg
 * @motion draw, flip, shake, spin, pop, press
 * @since 0.1.0
 * @csspart svg - The inline SVG element
 * @cssprop --bb-icon-size - Icon width and height (overrides `size`)
 * @cssprop --bb-icon-stroke - Stroke width in 24-unit space (default 2.5)
 * @fires {CustomEvent<{ name: string }>} bb-icon-load - Fired when the icon was resolved and rendered
 * @fires {CustomEvent<{ name: string }>} bb-icon-error - Fired when the name cannot be resolved
 */
export class BbIcon extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    name: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String, reflect: true },
    animation: { type: String, reflect: true },
    trigger: { type: String, reflect: true },
    flipped: { type: Boolean, reflect: true },
  };

  /** Icon name, for example `check`. Resolved from registered icons, the lazy resolver or the sprite. */
  declare name: IconName | (string & {});
  /** `sm` (16), `md` (20, default), `lg` (24), `xl` (32) or any CSS length such as `1.75rem`. */
  declare size: string;
  /** Accessible name. Empty (default) makes the icon decorative (`aria-hidden`). */
  declare label: string;
  /** `none` (default), `draw`, `flip`, `shake`, `spin`, `pop` or `press`. */
  declare animation: 'none' | 'draw' | 'flip' | 'shake' | 'spin' | 'pop' | 'press';
  /**
   * When the animation runs: `hover`, `active`, `state` (while the parent sets the boolean
   * attribute `data-on`), `always` or `none` (default). `press` follows the parent control instead.
   */
  declare trigger: 'none' | 'hover' | 'active' | 'state' | 'always';
  /** Rotate the icon 180 degrees (chevrons). */
  declare flipped: boolean;

  #content: TemplateResult | undefined;
  #pending: 'load' | 'error' | undefined;
  #token = 0;
  #running = 0;
  #settle: (() => void) | undefined;
  #pressTarget: Element | undefined;
  #observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.name = '';
    this.size = 'md';
    this.label = '';
    this.animation = 'none';
    this.trigger = 'none';
    this.flipped = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#syncMotion();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#unbindPress();
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') || !this.hasUpdated) {
      if (this.label) {
        this.removeAttribute('aria-hidden');
        this.setAttribute('role', 'img');
        this.setAttribute('aria-label', this.label);
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.setAttribute('aria-hidden', 'true');
      }
    }
    if (changed.has('name') || !this.hasUpdated) this.#resolve();
  }

  /** Synchronous lookup: registered icon, alias of a registered icon, or sprite reference. */
  #lookup(name: string): TemplateResult | undefined {
    const direct = renderIcon(name);
    if (direct && !isSprite(direct)) return direct;
    const alias = ICON_ALIASES[name];
    if (alias) {
      const viaAlias = renderIcon(alias);
      if (viaAlias) return viaAlias;
    }
    return direct;
  }

  #resolve(): void {
    const token = ++this.#token;
    const name = this.name;
    this.#content = undefined;
    this.#pending = undefined;
    if (!NAME.test(name)) {
      if (name) this.#pending = 'error';
      this.setState('missing');
      return;
    }
    const found = this.#lookup(name);
    if (found) {
      this.#content = found;
      this.#pending = 'load';
      this.setState('ready');
      return;
    }
    const resolver = getIconResolver();
    if (resolver && !isServer) {
      this.removeAttribute('data-state');
      void resolver(name).then((icon) => {
        if (token !== this.#token) return;
        const content = icon ? this.#lookup(name) : undefined;
        this.#content = content;
        this.#pending = content ? 'load' : 'error';
        this.setState(content ? 'ready' : 'missing');
        this.requestUpdate();
      });
      return;
    }
    this.#pending = 'error';
    this.setState('missing');
  }

  protected override updated(changed: PropertyValues<this>): void {
    const svg = this.renderRoot.querySelector<SVGElement>('[part~="svg"]');
    if (svg && changed.has('size')) {
      const custom = !PRESETS.has(this.size) && LENGTH.test(this.size.trim());
      if (custom)
        svg.style.setProperty(
          '--_size',
          /^\d*\.?\d+$/.test(this.size.trim()) ? `${this.size.trim()}px` : this.size.trim(),
        );
      else svg.style.removeProperty('--_size');
    }
    this.#syncMotion();
    if (this.#pending && this.name) {
      const type = this.#pending === 'load' ? 'bb-icon-load' : 'bb-icon-error';
      this.#pending = undefined;
      emit(this, type, { name: this.name });
    }
  }

  /** `data-reduced` mirrors the motion tokens (`--bb-dur` collapses to ~0 when reduced). */
  #syncMotion(): void {
    if (isServer) return;
    if (this.animation === 'none') {
      this.removeAttribute('data-reduced');
    } else {
      const dur = toMs(getComputedStyle(this).getPropertyValue('--bb-dur'));
      this.toggleAttribute('data-reduced', Number.isFinite(dur) && dur <= 1);
    }
    if (this.animation === 'press') this.#bindPress();
    else this.#unbindPress();
    if (
      this.animation === 'spin' &&
      !this.#observer &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      this.#observer = new IntersectionObserver((entries) => {
        const last = entries[entries.length - 1];
        if (last) this.toggleAttribute('data-offscreen', !last.isIntersecting);
      });
      this.#observer.observe(this);
    } else if (this.animation !== 'spin' && this.#observer) {
      this.#observer.disconnect();
      this.#observer = undefined;
      this.removeAttribute('data-offscreen');
    }
  }

  #press = (event: Event): void => {
    this.toggleAttribute('data-pressing', event.type === 'pointerdown');
  };

  #bindPress(): void {
    if (this.#pressTarget?.isConnected) return;
    const up = (n: Node): Node | null => {
      const parent = n.parentNode;
      return parent instanceof ShadowRoot ? parent.host : parent;
    };
    // Nearest button-like control, through light DOM parents and shadow hosts.
    let node = up(this);
    while (node && !(node instanceof Element && node.matches(PRESS_PARENT))) node = up(node);
    if (!(node instanceof Element)) return;
    this.#pressTarget = node;
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave']) {
      node.addEventListener(type, this.#press);
    }
  }

  #unbindPress(): void {
    const target = this.#pressTarget;
    if (!target) return;
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave']) {
      target.removeEventListener(type, this.#press);
    }
    this.#pressTarget = undefined;
    this.removeAttribute('data-pressing');
  }

  #motionStart = (): void => {
    if (this.animation === 'spin') return;
    if (this.#running++ === 0) {
      this.markAnimating(new Promise<void>((resolve) => (this.#settle = resolve)));
    }
  };

  #motionEnd = (): void => {
    if (this.#running > 0 && --this.#running === 0) this.#settle?.();
  };

  override render() {
    return html`<svg
      part="svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      data-testid=${ifDefined(this.testIdFor('svg'))}
      @animationstart=${this.#motionStart}
      @animationend=${this.#motionEnd}
      @animationcancel=${this.#motionEnd}
      @transitionrun=${this.#motionStart}
      @transitionend=${this.#motionEnd}
      @transitioncancel=${this.#motionEnd}
    >
      ${this.#content}
    </svg>`;
  }
}

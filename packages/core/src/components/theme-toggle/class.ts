import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { isReduced } from '../../motion/js/env.js';
import { themeReveal } from '../../motion/js/index.js';
import { lift } from '../../motion/primitives/lift.js';
import { press } from '../../motion/primitives/press.js';

import { strings } from './theme-toggle.strings.js';
import { styles } from './theme-toggle.styles.js';

type Mode = 'light' | 'dark' | 'system';
const MODES: readonly Mode[] = ['light', 'dark', 'system'];
const isMode = (v: unknown): v is Mode => MODES.includes(v as Mode);

const SUN =
  'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';
const MOON = 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z';
const SYSTEM = 'M3 4h18v12H3zM8 20h8M12 16v4';
const icon = (name: string, d: string) =>
  svg`<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
    ><path d=${d}></path></svg>`;

/**
 * A button that switches the page between light, dark and system themes and remembers the choice.
 * Temayı açık, koyu ve sistem arasında değiştiren, seçimi hatırlayan düğme.
 *
 * @tag bb-theme-toggle
 * @summary Theme switch that sets data-theme on its target and persists to cookie and localStorage.
 * @state light | dark | system
 * @testid-part button icon
 * @motion sun and moon swap with a rotate and scale spring, reveal wipe, press, lift
 * @since 0.1.0
 * @csspart button - The native button
 * @csspart icon - The wrapper of the sun, moon and system icons
 * @cssprop --bb-theme-toggle-size - Width and height of the button
 * @fires {CustomEvent<{ mode: string, resolved: string }>} bb-theme-change - The theme mode changed; `resolved` is `light` or `dark`
 */
export class BbThemeToggle extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, lift, press, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    mode: { type: String },
    cycle: { type: String, reflect: true },
    target: { type: String },
    storageKey: { type: String, attribute: 'storage-key' },
    transition: { type: String, reflect: true },
    _resolved: { state: true },
  };

  /** Current theme mode: `light`, `dark` or `system`. Set it to force a start value; leave it out to follow the target and storage. */
  declare mode: 'light' | 'dark' | 'system';
  /** `two` toggles light and dark; `three` also visits `system`. */
  declare cycle: 'two' | 'three';
  /** CSS selector of the element that receives `data-theme`. */
  declare target: string;
  /** Key for cookie and localStorage; empty disables persistence. */
  declare storageKey: string;
  /** How the change is shown: `none`, `fade` or `reveal`. */
  declare transition: 'none' | 'fade' | 'reveal';
  declare _resolved: 'light' | 'dark';

  #ready = false;
  #applied: Mode | undefined;
  #media: MediaQueryList | undefined;

  constructor() {
    super();
    this.mode = 'system';
    this.cycle = 'two';
    this.target = ':root';
    this.storageKey = 'bb-theme';
    this.transition = 'none';
    this._resolved = 'light';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    // Start from what the target already shows (set by theme-init), then from storage.
    // An explicit `mode` attribute wins; without one the target and then storage decide.
    if (!this.hasAttribute('mode')) {
      const fromTarget = this.#targetEl()?.getAttribute('data-theme');
      const stored = this.#read();
      this.mode = isMode(fromTarget) ? fromTarget : isMode(stored) ? stored : this.mode;
    }
    this.#applied = this.mode;
    this.#media = matchMedia('(prefers-color-scheme: dark)');
    this.#media.addEventListener('change', this.#onScheme);
    this._resolved = this.#resolve(this.mode);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#media?.removeEventListener('change', this.#onScheme);
    this.#media = undefined;
  }

  #targetEl(): HTMLElement | null {
    try {
      return document.querySelector<HTMLElement>(this.target || ':root');
    } catch {
      return document.documentElement;
    }
  }

  #read(): string | null {
    if (!this.storageKey) return null;
    try {
      return localStorage.getItem(this.storageKey);
    } catch {
      return null;
    }
  }

  #persist(mode: Mode): void {
    if (!this.storageKey) return;
    try {
      localStorage.setItem(this.storageKey, mode);
    } catch {
      // Storage can be blocked; the cookie below may still work.
    }
    try {
      const key = encodeURIComponent(this.storageKey);
      document.cookie = `${key}=${mode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Cookies can be blocked as well; the choice then lasts for this page only.
    }
  }

  #resolve(mode: Mode): 'light' | 'dark' {
    if (mode !== 'system') return mode;
    return this.#media?.matches ? 'dark' : 'light';
  }

  readonly #onScheme = (): void => {
    if (this.mode !== 'system') return;
    this._resolved = this.#resolve('system');
    emit(this, 'bb-theme-change', { mode: this.mode, resolved: this._resolved });
  };

  #next(): Mode {
    if (this.cycle === 'three') {
      return this.mode === 'light' ? 'dark' : this.mode === 'dark' ? 'system' : 'light';
    }
    return this._resolved === 'dark' ? 'light' : 'dark';
  }

  #apply(mode: Mode): void {
    const el = this.#targetEl();
    if (!el) return;
    if (mode === 'system') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', mode);
  }

  async #change(): Promise<void> {
    const next = this.#next();
    const doc = document as unknown as {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    // The attribute is applied inside the view transition callback so the snapshots differ.
    const swap = (): void => {
      this.#apply(next);
      this.mode = next;
    };
    if (this.transition === 'reveal') {
      const box = this.shadowRoot?.querySelector('button')?.getBoundingClientRect();
      const x = box ? box.left + box.width / 2 : innerWidth / 2;
      const y = box ? box.top + box.height / 2 : 0;
      await themeReveal(x, y, swap);
    } else if (
      this.transition === 'fade' &&
      typeof doc.startViewTransition === 'function' &&
      !isReduced(this)
    ) {
      await doc.startViewTransition.call(document, swap).finished.catch(() => undefined);
    } else {
      swap();
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!isMode(this.mode)) this.mode = 'system';
    this.setState(this.mode);
    if (changed.has('mode') && !isServer && this.#ready) {
      // Programmatic changes (and clicks) land here: apply, persist, announce.
      this.#apply(this.mode);
      this._resolved = this.#resolve(this.mode);
    }
    // Lets the icon follow the resolved theme while the mode is `system`.
    this.setAttribute('data-resolved', this._resolved);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer) return;
    if (!this.#ready) {
      this.#ready = true;
      // An explicit starting mode with nothing stored yet still reaches the target (not persisted).
      const el = this.#targetEl();
      if (el && this.mode !== 'system' && el.getAttribute('data-theme') !== this.mode) {
        this.#apply(this.mode);
      }
      return;
    }
    if (changed.has('mode') && this.#applied !== this.mode) {
      this.#applied = this.mode;
      this.#persist(this.mode);
      emit(this, 'bb-theme-change', { mode: this.mode, resolved: this._resolved });
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const three = this.cycle === 'three';
    const nextMode = this.#next();
    const label = three
      ? this.t(nextMode === 'light' ? 'nextLight' : nextMode === 'dark' ? 'nextDark' : 'nextSystem')
      : this.t('dark');
    return html`<button
      part="button"
      type="button"
      aria-label=${this.ariaLabel || label}
      aria-pressed=${ifDefined(three ? undefined : String(this._resolved === 'dark'))}
      data-testid=${testid('button')}
      @click=${() => void this.#change()}
    >
      <span part="icon" data-testid=${testid('icon')}
        >${icon('light', SUN)}${icon('dark', MOON)}${icon('system', SYSTEM)}</span
      >
    </button>`;
  }
}

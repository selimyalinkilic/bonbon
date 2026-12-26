import {
  html,
  isServer,
  type CSSResultGroup,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { trackExit } from '../../internal/popover.js';
import { lockScroll, unlockScroll } from '../../internal/scroll-lock.js';
import { isReduced, readMotion } from '../../motion/js/env.js';

import { strings } from './dialog.strings.js';
import { styles } from './dialog.styles.js';

/** `swipe` comes from `bb-drawer`, which builds on this class. */
type DialogCloseReason = 'escape' | 'backdrop' | 'close-button' | 'api' | 'swipe';

const CLOSE_ICON = 'M6 6l12 12M18 6L6 18';

/** The deepest focused element, looking through open shadow roots. */
function deepActiveElement(): HTMLElement | null {
  let el: Element | null = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el instanceof HTMLElement && el !== document.body ? el : null;
}

/**
 * A modal dialog on a native dialog element: focus trap, Escape and focus return come from the platform.
 * Odağı tutan, Escape ile kapanan, yaylanarak açılan pencere.
 *
 * @tag bb-dialog
 * @summary Native dialog with a cancelable close request, spring entrance and a finished exit before after-close.
 * @state open | closed
 * @testid-part dialog backdrop panel header body footer close
 * @motion panel lands (translateY, scale, hard shadow grows), backdrop fades, footer buttons stagger, exit reverses faster
 * @since 0.1.0
 * @attr {boolean} open - Shows the dialog
 * @attr {boolean} non-modal - Opens without a focus trap or inert page
 * @attr {boolean} non-dismissible - Escape and backdrop clicks do not ask to close; the close button is hidden
 * @attr {string} size - sm | md | lg | full
 * @attr {string} label - Accessible name when no heading is slotted
 * @slot heading - Dialog title (use a heading element)
 * @slot - Body content
 * @slot footer - Actions
 * @slot close - Replaces the close icon
 * @csspart dialog - The native dialog element
 * @csspart backdrop - The dimmed layer behind the panel
 * @csspart panel - The card that lands
 * @csspart header - Heading and close button row
 * @csspart body - Scrollable content
 * @csspart footer - Action row
 * @csspart close - The close button
 * @cssprop --bb-dialog-width - Panel inline size
 * @fires {Event} bb-open - The dialog was opened
 * @fires {Event} bb-after-open - The entrance animation finished
 * @fires {CustomEvent<{ reason: 'escape' | 'backdrop' | 'close-button' | 'api' }>} bb-request-close - Cancelable; call preventDefault() to keep it open
 * @fires {Event} bb-close - The dialog started closing
 * @fires {Event} bb-after-close - The exit animation finished
 */
export class BbDialog extends HostLabelMixin(BonbonElement) {
  static override styles: CSSResultGroup[] = [BonbonElement.styles, styles];
  static override strings: typeof BonbonElement.strings = strings;
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    nonModal: { type: Boolean, reflect: true, attribute: 'non-modal' },
    nonDismissible: { type: Boolean, reflect: true, attribute: 'non-dismissible' },
    size: { type: String, reflect: true },
    label: { type: String },
    _hasHeading: { state: true },
  };

  /** Whether the dialog is shown. */
  declare open: boolean;
  /** Open without a focus trap (`show()` instead of `showModal()`). */
  declare nonModal: boolean;
  /** Ignore Escape and backdrop clicks. */
  declare nonDismissible: boolean;
  /** Panel width. */
  declare size: 'sm' | 'md' | 'lg' | 'full';
  /** Accessible name when no heading is slotted. */
  declare label: string;
  declare _hasHeading: boolean;

  #invoker: HTMLElement | null = null;
  #shown = false;
  #run = 0;

  constructor() {
    super();
    this.open = false;
    this.nonModal = false;
    this.nonDismissible = false;
    this.size = 'md';
    this.label = '';
    this._hasHeading = false;
    if (!isServer) this.addEventListener('command', this.#onCommand as EventListener);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    unlockScroll(this);
  }

  /** Convenience for `!nonModal`. */
  get modal(): boolean {
    return !this.nonModal;
  }
  set modal(value: boolean) {
    this.nonModal = !value;
  }
  /** Convenience for `!nonDismissible`. */
  get dismissible(): boolean {
    return !this.nonDismissible;
  }
  set dismissible(value: boolean) {
    this.nonDismissible = !value;
  }

  /** Open the dialog. */
  show(): void {
    this.open = true;
  }

  /** Ask to close (reason `api`); the request can be cancelled. Returns whether it closed. */
  close(): boolean {
    return this.requestClose('api');
  }

  get #dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector('dialog');
  }

  readonly #onCommand = (event: Event & { command?: string }): void => {
    if (event.command === 'show-modal' || event.command === '--show') this.show();
    else if (event.command === 'close' || event.command === '--close') this.close();
  };

  /** Fires the cancelable `bb-request-close` and closes unless it was prevented. */
  protected requestClose(reason: DialogCloseReason): boolean {
    if (!this.open) return true;
    const ok = emitLifecycle(this, 'bb-request-close', { reason }, { cancelable: true });
    if (ok) this.open = false;
    return ok;
  }

  protected readonly onCancel = (event: Event): void => {
    // Escape: never let the platform close it; our request decides.
    event.preventDefault();
    if (!this.nonDismissible) this.requestClose('escape');
  };

  protected readonly onNativeClose = (): void => {
    // The platform closed it anyway (for example repeated Escape); stay in sync. The event comes in
    // a later task, so after a quick reopen it still reports the previous close: ignore that one.
    if (this.#shown && !this.#dialog?.open) this.open = false;
  };

  #onBackdrop(): void {
    if (!this.nonDismissible) this.requestClose('backdrop');
  }

  /** Resolve once animations running inside the dialog are done (or a safety timeout passes). */
  async #settle(dialog: HTMLElement, run: number): Promise<boolean> {
    if (isReduced(this)) return run === this.#run;
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    const limit = readMotion(this).duration * 2 + 100;
    const anims = dialog.getAnimations({ subtree: true });
    if (anims.length) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise<void>((r) => setTimeout(r, limit)),
      ]);
    }
    return run === this.#run;
  }

  async #transition(opening: boolean): Promise<void> {
    const dialog = this.#dialog;
    if (!dialog) return;
    const run = ++this.#run;
    if (opening) {
      this.#invoker = deepActiveElement();
      if (!dialog.open) {
        trackExit(dialog);
        if (this.nonModal) dialog.show();
        else {
          dialog.showModal();
          lockScroll(this);
        }
      }
      this.#shown = true;
      emitLifecycle(this, 'bb-open');
      const ok = await this.markAnimating(this.#settle(dialog, run));
      if (ok) emitLifecycle(this, 'bb-after-open');
    } else {
      if (dialog.open) dialog.close();
      unlockScroll(this);
      this.#shown = false;
      emitLifecycle(this, 'bb-close');
      const ok = await this.markAnimating(this.#settle(dialog, run));
      if (!ok) return;
      const invoker = this.#invoker;
      this.#invoker = null;
      if (invoker?.isConnected) invoker.focus({ preventScroll: true });
      emitLifecycle(this, 'bb-after-close');
    }
  }

  protected override firstUpdated(): void {
    // Pointer-only affordance (Escape and the close button are the keyboard paths).
    this.renderRoot
      .querySelector('[part~="backdrop"]')
      ?.addEventListener('click', () => this.#onBackdrop());
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('open') && (this.open || changed.get('open') !== undefined)) {
      if (this.open !== this.#shown) void this.#transition(this.open);
    }
  }

  #onHeadingSlot(event: Event): void {
    this._hasHeading = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const name = this.label || this.ariaLabel || (this._hasHeading ? '' : this.t('label'));
    return html`<dialog
      part="dialog"
      data-testid=${testid('dialog')}
      aria-label=${ifDefined(name || undefined)}
      aria-labelledby=${ifDefined(name ? undefined : 'heading')}
      @cancel=${this.onCancel}
      @close=${this.onNativeClose}
    >
      <div part="backdrop" data-testid=${testid('backdrop')}></div>
      <div part="panel" data-testid=${testid('panel')}>
        <div part="header" data-testid=${testid('header')}>
          <div id="heading" class="heading">
            <slot name="heading" @slotchange=${this.#onHeadingSlot}></slot>
          </div>
          ${
            this.nonDismissible
              ? null
              : html`<button
                  part="close"
                  type="button"
                  aria-label=${this.t('close')}
                  data-testid=${testid('close')}
                  @click=${() => this.requestClose('close-button')}
                >
                  <slot name="close"
                    ><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${CLOSE_ICON}></path></svg
                  ></slot>
                </button>`
          }
        </div>
        <div part="body" data-testid=${testid('body')}><slot></slot></div>
        <div part="footer" data-testid=${testid('footer')}><slot name="footer"></slot></div>
      </div>
    </dialog>`;
  }
}

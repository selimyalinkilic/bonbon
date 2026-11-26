import { isServer, type LitElement } from 'lit';

type Constructor<T = object> = abstract new (...args: any[]) => T; // eslint-disable-line @typescript-eslint/no-explicit-any

export interface FormControlInterface {
  name: string;
  disabled: boolean;
  required: boolean;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  checkValidity(): boolean;
  reportValidity(): boolean;
  /** Push the control's value to the form. */
  setFormValue(value: File | string | FormData | null, state?: unknown): void;
  /** Mirror a flag on the CustomStateSet (`:state(checked)`). */
  setCustomState(state: string, on: boolean): void;
  setValidity(flags?: ValidityStateFlags, message?: string, anchor?: HTMLElement): void;
  /** Called by the form on reset. Restore the default value here. */
  onFormReset(): void;
  /** Called when the browser restores state (back/forward, autofill). */
  onFormStateRestore(state: unknown, mode: 'restore' | 'autocomplete'): void;
  /** Called after `disabled` changes through the form (fieldset). */
  onFormDisabled(disabled: boolean): void;
}

/**
 * Form-associated custom element behavior (ElementInternals) on top of a Lit element.
 *
 * Adds the reflected attributes `name`, `disabled` and `required`. The manifest analyzer only
 * reads component `class.ts` files, so each component documents the ones it uses with
 * `@attr {string} name - …` / `@attr {boolean} disabled - …` in its class JSDoc.
 */
export function FormControlMixin<T extends Constructor<LitElement>>(
  Base: T,
): T & Constructor<FormControlInterface> {
  abstract class FormControl extends Base implements FormControlInterface {
    static formAssociated = true;
    static properties = {
      name: { type: String, reflect: true },
      disabled: { type: Boolean, reflect: true },
      required: { type: Boolean, reflect: true },
    };

    declare name: string;
    declare disabled: boolean;
    declare required: boolean;
    readonly #internals: ElementInternals | undefined;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    constructor(...args: any[]) {
      super(...args);
      this.name = '';
      this.disabled = false;
      this.required = false;
      if (!isServer && typeof this.attachInternals === 'function') {
        this.#internals = this.attachInternals();
      }
    }

    get form(): HTMLFormElement | null {
      return this.#internals?.form ?? null;
    }
    get validity(): ValidityState | undefined {
      return this.#internals?.validity;
    }
    get validationMessage(): string {
      return this.#internals?.validationMessage ?? '';
    }
    checkValidity(): boolean {
      return this.#internals?.checkValidity() ?? true;
    }
    reportValidity(): boolean {
      return this.#internals?.reportValidity() ?? true;
    }
    setFormValue(value: File | string | FormData | null, state?: unknown): void {
      const internals = this.#internals;
      if (!internals) return;
      if (state === undefined) internals.setFormValue(value);
      else internals.setFormValue(value, state as File | string | FormData | null);
    }
    setCustomState(state: string, on: boolean): void {
      const states = this.#internals?.states;
      if (!states) return;
      try {
        if (on) states.add(state);
        else states.delete(state);
      } catch {
        // Older engines only accept dashed idents (`--state`); ignore, data-state still reflects it.
      }
    }
    setValidity(flags?: ValidityStateFlags, message?: string, anchor?: HTMLElement): void {
      const internals = this.#internals;
      if (!internals) return;
      if (flags === undefined || Object.keys(flags).length === 0) internals.setValidity({});
      else internals.setValidity(flags, message, anchor);
    }

    onFormReset(): void {}
    onFormStateRestore(_state: unknown, _mode: 'restore' | 'autocomplete'): void {}
    onFormDisabled(_disabled: boolean): void {}

    formResetCallback(): void {
      this.onFormReset();
    }
    formStateRestoreCallback(state: unknown, mode: 'restore' | 'autocomplete'): void {
      this.onFormStateRestore(state, mode);
    }
    formDisabledCallback(disabled: boolean): void {
      this.disabled = disabled;
      this.onFormDisabled(disabled);
    }
  }
  return FormControl as unknown as T & Constructor<FormControlInterface>;
}

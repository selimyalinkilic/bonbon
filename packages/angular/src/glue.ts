/* eslint-disable no-restricted-syntax -- Angular metadata needs decorators */
/**
 * Hand-written glue for the generated Angular wrappers: input -> property syncing, typed DOM
 * listeners and the base ControlValueAccessor behind `formControlName` / `ngModel`.
 */
import { DestroyRef, ElementRef, Directive, effect, inject, type Signal } from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';

/** Assign a signal input to a host property whenever it changes; `undefined` leaves the default alone. */
export function syncProperty(host: HTMLElement, name: string, source: Signal<unknown>): void {
  effect(() => {
    const value = source();
    if (value !== undefined) (host as unknown as Record<string, unknown>)[name] = value;
  });
}

/** addEventListener that is removed when the injection context is destroyed. */
export function listen(host: HTMLElement, event: string, handler: (event: Event) => void): void {
  host.addEventListener(event, handler);
  inject(DestroyRef).onDestroy(() => host.removeEventListener(event, handler));
}

/**
 * Base class of the generated value accessors. A subclass passes the model property and the
 * event that signals a user change (`checked` + `change` for bb-switch).
 */
@Directive()
export abstract class BonbonValueAccessor implements ControlValueAccessor {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  #onChange: (value: unknown) => void = () => undefined;
  #onTouched: () => void = () => undefined;

  readonly #property: string;

  protected constructor(property: string, event: string) {
    this.#property = property;
    listen(this.#host, event, () => {
      this.#onChange((this.#host as unknown as Record<string, unknown>)[this.#property]);
    });
    listen(this.#host, 'focusout', () => {
      this.#onTouched();
    });
  }

  writeValue(value: unknown): void {
    (this.#host as unknown as Record<string, unknown>)[this.#property] = value ?? this.emptyValue();
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.#onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.#onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    (this.#host as unknown as Record<string, unknown>)['disabled'] = isDisabled;
  }

  /** A null form value clears the control: false for boolean models, empty string otherwise. */
  private emptyValue(): unknown {
    const current = (this.#host as unknown as Record<string, unknown>)[this.#property];
    return typeof current === 'boolean' ? false : '';
  }
}

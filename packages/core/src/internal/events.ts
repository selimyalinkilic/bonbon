export interface EmitOptions {
  cancelable?: boolean;
  bubbles?: boolean;
  composed?: boolean;
}

/** Dispatch a CustomEvent that bubbles and is composed by default. Returns false when cancelled. */
export function emit<T = undefined>(
  host: EventTarget,
  name: string,
  detail?: T,
  options: EmitOptions = {},
): boolean {
  const event = new CustomEvent<T>(name, {
    detail: detail as T,
    bubbles: options.bubbles ?? true,
    composed: options.composed ?? true,
    cancelable: options.cancelable ?? false,
  });
  return host.dispatchEvent(event);
}

/**
 * Dispatch an open or close event. Like the native `toggle` and `close` it stays on the element:
 * a select inside a dialog must not run the dialog's `bb-close` handler.
 */
export function emitLifecycle<T = undefined>(
  host: EventTarget,
  name: string,
  detail?: T,
  options: Pick<EmitOptions, 'cancelable'> = {},
): boolean {
  return emit(host, name, detail, { ...options, bubbles: false, composed: false });
}

/** The native pair of a form control, after the user changed its value. */
export function emitChange(host: EventTarget): void {
  for (const type of ['input', 'change']) {
    host.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }
}

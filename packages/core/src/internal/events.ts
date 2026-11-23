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

const tags = new WeakMap<object, string>();

/** The tag of a class; an element does not know its own on the server. */
export const tagOf = (ctor: object): string | undefined => tags.get(ctor);

/**
 * Guarded registration: a no-op when the tag is already defined with the same class, a warning
 * when a different class owns it. Safe on the server (no registry there).
 */
export function define(tag: string, ctor: CustomElementConstructor): void {
  if (!tags.has(ctor)) tags.set(ctor, tag);
  const registry = globalThis.customElements;
  if (!registry) return;
  const existing = registry.get(tag);
  if (existing === undefined) {
    registry.define(tag, ctor);
  } else if (existing !== ctor) {
    console.warn(`[bonbon] <${tag}> is already defined with a different class; skipping.`);
  }
}

/**
 * Hand-written glue for the generated Svelte wrappers. `definedProps` drops undefined values so
 * element defaults stay intact; on the server it also drops `false`, so output never carries
 * a literal `attr="false"` (which a boolean attribute would read as true).
 */
export function definedProps(props: Record<string, unknown>): Record<string, unknown> {
  const server = typeof window === 'undefined';
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined) continue;
    if (server && value === false) continue;
    out[name] = value;
  }
  return out;
}

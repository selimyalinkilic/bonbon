/**
 * Hand-written glue for the generated Svelte wrappers. `definedProps` drops undefined values so
 * element defaults stay intact. It also drops `false` where writing it would turn the feature on: on
 * the server (output never carries a literal `attr="false"`), and for attribute-named keys such as
 * `show-value`, which Svelte writes with `setAttribute` (a present attribute reads as true).
 */
export function definedProps(props: Record<string, unknown>): Record<string, unknown> {
  const server = typeof window === 'undefined';
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined) continue;
    if (value === false && (server || name.includes('-'))) continue;
    out[name] = value;
  }
  return out;
}

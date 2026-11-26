import { createHash } from 'node:crypto';

import { themeInitScriptHash } from '../theme/theme-init-hash.js';

export { themeInitScriptHash };

/** A CSP hash source expression for `text` (UTF-8): `'sha256-<base64>'`. */
export function cspHash(text: string): string {
  return `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
}

/**
 * CSP hash sources (`'sha256-…'`) of every `<style>` element in server-rendered HTML, including
 * the ones inside Declarative Shadow DOM templates. Duplicates are removed; order is stable.
 * Put them in `style-src` so the page needs no `'unsafe-inline'`.
 */
export function styleHashes(html: string): string[] {
  const hashes = new Set<string>();
  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    hashes.add(cspHash(match[1] ?? ''));
  }
  return [...hashes];
}

export interface CspOptions {
  /** Extra `style-src` sources, for example the result of `styleHashes(html)`. */
  styleHashes?: readonly string[];
  /** Extra `script-src` sources, for example `themeInitScriptHash` when it is inlined. */
  scriptHashes?: readonly string[];
  /** Trusted Types policy names besides `lit-html`. */
  trustedTypes?: readonly string[];
}

/**
 * A strict policy for pages that use Bonbon: no inline code except the given hashes, Trusted
 * Types required, and only Lit's `lit-html` policy allowed.
 */
export function contentSecurityPolicy(options: CspOptions = {}): string {
  const list = (base: string, extra: readonly string[] = []): string =>
    [base, ...new Set(extra)].join(' ');
  return [
    "default-src 'self'",
    `script-src ${list("'self'", options.scriptHashes)}`,
    `style-src ${list("'self'", options.styleHashes)}`,
    "object-src 'none'",
    "base-uri 'none'",
    "require-trusted-types-for 'script'",
    `trusted-types ${list('lit-html', options.trustedTypes)}`,
  ].join('; ');
}

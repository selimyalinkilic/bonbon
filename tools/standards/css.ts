/**
 * CSS extractor and `@eslint/css` run (PLAN addendum 18.3).
 *
 * `extractCss(source)` finds every css`...` template in a source file. `${...}` expressions are
 * replaced by `var(--_x)` (or by a comment when they stand alone) so the rest stays valid CSS;
 * line numbers are kept so findings point at the original file.
 */
import { readFileSync } from 'node:fs';

import css from '@eslint/css';
import { ESLint } from 'eslint';

export interface CssBlock {
  /** 1-based line of the first character after the opening backtick. */
  startLine: number;
  css: string;
}

export interface CssFinding {
  file: string;
  line: number;
  rule: string;
  message: string;
}

/** Walk a `${ ... }` expression starting after `${`; returns the index after the closing `}`. */
function skipExpression(src: string, from: number): number {
  let depth = 1;
  let i = from;
  while (i < src.length && depth > 0) {
    const ch = src[i]!;
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (ch === '`') i = skipTemplate(src, i + 1) - 1;
    else if (ch === "'" || ch === '"') {
      i++;
      while (i < src.length && src[i] !== ch) i += src[i] === '\\' ? 2 : 1;
    }
    i++;
  }
  return i;
}

/** Skip a template literal body (after the opening backtick); returns index after the closing one. */
function skipTemplate(src: string, from: number): number {
  let i = from;
  while (i < src.length && src[i] !== '`') {
    if (src[i] === '\\') i += 2;
    else if (src[i] === '$' && src[i + 1] === '{') i = skipExpression(src, i + 2);
    else i++;
  }
  return i + 1;
}

export function extractCss(source: string): CssBlock[] {
  const blocks: CssBlock[] = [];
  const tag = /(?<![\w$.`])css`/g;
  let m: RegExpExecArray | null;
  while ((m = tag.exec(source))) {
    // A mention inside a comment line (for example "Lit `css` fragments") is not a template.
    const lineStart = source.lastIndexOf('\n', m.index) + 1;
    if (/^\s*(\*|\/\/|\/\*)/.test(source.slice(lineStart, m.index))) continue;
    const start = m.index + m[0].length;
    let out = '';
    let i = start;
    while (i < source.length && source[i] !== '`') {
      if (source[i] === '\\') {
        out += source.slice(i, i + 2);
        i += 2;
      } else if (source[i] === '$' && source[i + 1] === '{') {
        const end = skipExpression(source, i + 2);
        const before = out.replace(/[ \t]+$/, '');
        const standalone = before === '' || /[;{}\n]$/.test(before);
        const newlines = source.slice(i, end).split('\n').length - 1;
        // An expression in a selector prelude (next delimiter is `{`) becomes an attribute selector.
        const next = /[{;}]/.exec(source.slice(end));
        const inPrelude = next?.[0] === '{' && !standalone;
        out +=
          (standalone ? '/* expr */' : inPrelude ? '[data-x]' : 'var(--_x, inherit)') +
          '\n'.repeat(newlines);
        i = end;
      } else {
        out += source[i];
        i++;
      }
    }
    const startLine = source.slice(0, start).split('\n').length;
    // Declarations to put into a rule (`${srOnly}`) are no style sheet: give them a rule.
    const css = !out.includes('{') && out.includes(':') ? `x {${out}}` : out;
    blocks.push({ startLine, css });
    tag.lastIndex = i + 1;
  }
  return blocks;
}

/** 18.1.2 rows with a tested fallback: newly available or partial features that may be used. */
export const BASELINE_ALLOW = {
  allowProperties: [
    'transition-behavior',
    'interpolate-size',
    'anchor-name',
    'position-anchor',
    'position-area',
    'field-sizing',
    'view-transition-name',
    // Only acts in forced colors, a mode that Safari (the engine without it) does not have.
    'forced-color-adjust',
    // Finishing touches: without them the component works and reads the same.
    'content-visibility',
    'overflow-clip-margin',
    'overscroll-behavior',
    'overscroll-behavior-inline',
    'resize',
    'scrollbar-width',
    // Works in the current engines; an older Safari only lets the text be marked.
    'user-select',
  ],
  allowPropertyValues: { 'text-wrap': ['balance'] },
  allowAtRules: ['starting-style', 'scope', 'position-try'],
  // `:fullscreen`: an iPhone has no full screen for a page, the rules then never apply.
  allowSelectors: ['details-content', 'state', 'popover-open', 'fullscreen'],
  allowFunctions: ['anchor', 'anchor-size'],
} as const;

export function cssConfig(): ConstructorParameters<typeof ESLint>[0] {
  return {
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ['**/*.css'],
        plugins: { css },
        language: 'css/css',
        rules: {
          'css/use-baseline': ['error', { available: 'widely', ...BASELINE_ALLOW }],
          // Tokens come from tokens.css, so `var(--bb-*)` is unknown to a single component file.
          'css/no-invalid-properties': ['error', { allowUnknownVariables: true }],
        },
      },
    ],
  } as never;
}

export async function lintCssText(text: string, file = 'inline.css'): Promise<CssFinding[]> {
  const eslint = new ESLint(cssConfig());
  const [result] = await eslint.lintText(text, {
    filePath: file.endsWith('.css') ? file : `${file}.css`,
  });
  return (result?.messages ?? []).map((msg) => ({
    file,
    line: msg.line,
    rule: msg.ruleId ?? 'parse',
    message: msg.message,
  }));
}

/** Extract css`` blocks from `.ts`/`.js` files and `.css` files, lint all, map lines back. */
export async function lintCssFiles(files: string[]): Promise<CssFinding[]> {
  const findings: CssFinding[] = [];
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    if (file.endsWith('.css')) {
      findings.push(...(await lintCssText(source, file)));
      continue;
    }
    for (const block of extractCss(source)) {
      for (const f of await lintCssText(block.css, file)) {
        findings.push({ ...f, line: block.startLine + f.line - 1 });
      }
    }
  }
  return findings;
}

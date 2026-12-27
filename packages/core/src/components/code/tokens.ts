/**
 * Splits code into colored pieces. It knows the shape of words, texts and comments, not the grammar:
 * enough to read by, small enough to be on every page. The pieces put together are always the code.
 */
export type Kind = '' | 'comment' | 'string' | 'keyword' | 'number' | 'name';
export type Token = [kind: Kind, text: string];
type Rule = [kind: Kind, pattern: string];

/** Longer code is shown without colors, so that a page never waits for it. */
const LONGEST = 100_000;

// The end of the code, as `$` is the end of a line here.
const COMMENT = String.raw`\/\*[^]*?(?:\*\/|(?![^]))`;
const LINE_STRINGS = String.raw`"(?:[^"\\\n]|\\[^])*"?|'(?:[^'\\\n]|\\[^])*'?`;

const JS: Rule[] = [
  ['comment', String.raw`\/\/.*|${COMMENT}`],
  ['string', `${LINE_STRINGS}|${String.raw`\x60(?:[^\x60\\]|\\[^])*\x60?`}`],
  ['number', String.raw`\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)n?\b`],
  [
    'keyword',
    String.raw`(?<![.$\w])(?:abstract|as|async|await|break|case|catch|class|const|continue|declare|default|delete|do|else|enum|export|extends|false|finally|for|from|function|if|implements|import|in|instanceof|interface|let|new|null|of|private|protected|public|readonly|return|satisfies|static|super|switch|this|throw|true|try|type|typeof|undefined|var|void|while|yield)(?![$\w])(?!\s*:)`,
  ],
  ['name', String.raw`[A-Za-z_$][$\w]*(?=\()`],
  // The rest of a word, so that no part of it is taken for something else.
  ['', String.raw`[$\w]+`],
];

const CSS: Rule[] = [
  ['comment', COMMENT],
  ['string', LINE_STRINGS],
  ['keyword', String.raw`@[\w-]+|!important\b`],
  ['name', String.raw`--[\w-]+|(?<![\w-])[a-z-]+(?=\s*:\s)`],
  ['number', String.raw`#[\da-fA-F]{3,8}\b|(?<![\w-])-?(?:\d+(?:\.\d+)?|\.\d+)(?:%|[a-z]+\b)?`],
  ['', String.raw`[\w-]+`],
];

const JSON_RULES: Rule[] = [
  ['name', String.raw`"(?:[^"\\\n]|\\.)*"(?=\s*:)`],
  ['string', String.raw`"(?:[^"\\\n]|\\.)*"?`],
  ['number', String.raw`-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b`],
  ['keyword', String.raw`\b(?:true|false|null)\b`],
];

const SHELL: Rule[] = [
  ['comment', String.raw`(?<![^\s])#.*`],
  ['string', String.raw`"(?:[^"\\]|\\[^])*"?|'[^']*'?`],
  ['number', String.raw`\$(?:\w+|\{[^}\n]*\}?)`],
  ['name', String.raw`(?<![^\s])--?[A-Za-z][\w-]*`],
  ['keyword', String.raw`(?<=^[ \t]*|[|;&][ \t]*)[A-Za-z][\w.-]*(?![\w=])`],
  ['', String.raw`[\w./@-]+`],
];

const TAG: Rule[] = [
  ['string', String.raw`"[^"]*"?|'[^']*'?`],
  ['keyword', String.raw`^<\/?[A-Za-z][\w:.-]*`],
  ['name', String.raw`[^\s"'<>\/=]+`],
];

const RULES: Record<string, Rule[]> = { js: JS, css: CSS, json: JSON_RULES, sh: SHELL };
const ALIAS: Record<string, string> = {
  javascript: 'js',
  jsx: 'js',
  ts: 'js',
  tsx: 'js',
  typescript: 'js',
  mjs: 'js',
  scss: 'css',
  jsonc: 'json',
  bash: 'sh',
  shell: 'sh',
  zsh: 'sh',
  html: 'html',
  xml: 'html',
  svg: 'html',
  vue: 'html',
  svelte: 'html',
};

const compiled = new Map<Rule[], RegExp>();

function split(code: string, rules: Rule[]): Token[] {
  let pattern = compiled.get(rules);
  if (!pattern)
    compiled.set(
      rules,
      (pattern = new RegExp(rules.map(([, source]) => `(${source})`).join('|'), 'gm')),
    );
  const tokens: Token[] = [];
  let at = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > at) tokens.push(['', code.slice(at, match.index)]);
    const rule = match.slice(1).findIndex((group) => group !== undefined);
    tokens.push([rules[rule]![0], match[0]]);
    at = match.index + match[0].length;
  }
  if (at < code.length) tokens.push(['', code.slice(at)]);
  return tokens;
}

/** Comments, tags with their attributes, and the scripts and styles between them. */
function splitHtml(code: string): Token[] {
  const tokens: Token[] = [];
  const parts = /<!--[^]*?(?:-->|$)|<[/!]?[A-Za-z](?:"[^"]*"|'[^']*'|[^"'>])*>?/g;
  let at = 0;
  let inside = '';
  const between = (text: string) => {
    if (!text) return;
    if (inside) tokens.push(...split(text, RULES[inside]!));
    else tokens.push(['', text]);
  };
  for (let match = parts.exec(code); match; match = parts.exec(code)) {
    const [text] = match;
    // In a script `a<b` is not a tag.
    if (inside && !/^<\/(?:script|style)\b/i.test(text)) {
      parts.lastIndex = match.index + 1;
      continue;
    }
    between(code.slice(at, match.index));
    at = match.index + text.length;
    if (text.startsWith('<!--')) tokens.push(['comment', text]);
    else tokens.push(...split(text, TAG));
    const open = /^<(script|style)\b/i.exec(text)?.[1]?.toLowerCase();
    inside = open && !text.endsWith('/>') ? (open === 'style' ? 'css' : 'js') : '';
  }
  between(code.slice(at));
  return tokens;
}

export function tokenize(code: string, language: string): Token[] {
  const name = language.toLowerCase();
  const known = ALIAS[name] ?? name;
  if (code.length > LONGEST) return [['', code]];
  if (known === 'html') return splitHtml(code);
  return Object.hasOwn(RULES, known) ? split(code, RULES[known]!) : [['', code]];
}

/** The pieces of each line. */
export function linesOf(tokens: readonly Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const [kind, text] of tokens)
    text.split('\n').forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines.at(-1)!.push([kind, part]);
    });
  return lines;
}

/** `2,4-6` as the numbers of the lines. */
export function parseLines(text: string): Set<number> {
  const lines = new Set<number>();
  for (const [, from, to] of text.matchAll(/(\d+)(?:\s*-\s*(\d+))?/g)) {
    const last = Math.min(Number(to ?? from), Number(from) + 10_000);
    for (let line = Number(from); line <= last; line++) lines.add(line);
  }
  return lines;
}

/** Take away what only comes from the place in the page: empty lines around it and the common indent. */
export function dedent(text: string): string {
  const lines = text.replaceAll('\r\n', '\n').split('\n');
  while (lines.length > 0 && !lines[0]!.trim()) lines.shift();
  while (lines.length > 0 && !lines.at(-1)!.trim()) lines.pop();
  const indents = lines
    .filter((line) => line.trim())
    .map((line) => /^[ \t]*/.exec(line)![0].length);
  const indent = indents.length > 0 ? indents.reduce((a, b) => Math.min(a, b)) : 0;
  return lines.map((line) => line.slice(indent)).join('\n');
}

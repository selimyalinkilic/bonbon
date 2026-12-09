/** Output of the `html` tag or `raw()`: trusted markup that is not escaped again. */
export class SafeHtml {
  readonly value: string;
  constructor(value: string) {
    this.value = value;
  }
  toString(): string {
    return this.value;
  }
}

export type Child = SafeHtml | string | number | null | undefined | false | readonly Child[];

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch] ?? ch);
}

/** Marks a string as trusted markup (opt out of escaping). */
export function raw(value: string): SafeHtml {
  return new SafeHtml(value);
}

function stringify(child: Child): string {
  if (child === null || child === undefined || child === false) return '';
  if (child instanceof SafeHtml) return child.value;
  if (Array.isArray(child)) return child.map(stringify).join('');
  return escapeHtml(String(child));
}

/** Tagged template: interpolations are escaped unless they are `SafeHtml`. */
export function html(strings: TemplateStringsArray, ...values: Child[]): SafeHtml {
  let out = '';
  strings.forEach((chunk, i) => {
    out += chunk;
    if (i < values.length) out += stringify(values[i] as Child);
  });
  return new SafeHtml(out);
}

export function join(items: readonly Child[], separator: Child = ''): SafeHtml {
  const sep = stringify(separator);
  return new SafeHtml(items.map(stringify).join(sep));
}

export function toMarkup(child: Child): string {
  return stringify(child);
}

/** Only http(s), mailto and tel links survive; anything else becomes a harmless hash. */
export function safeUrl(url: string): string {
  return /^(https?:\/\/|mailto:|tel:)/i.test(url.trim()) ? url.trim() : '#';
}

export interface TypeaheadOptions {
  /** Milliseconds before the buffer resets. */
  timeout?: number;
  /** Locale used for case folding (Turkish dotted/dotless i). */
  lang?: () => string;
}

/** Type-to-select helper for listboxes and menus. */
export class Typeahead {
  #buffer = '';
  #timer: ReturnType<typeof setTimeout> | undefined;
  readonly #timeout: number;
  readonly #lang: () => string;

  constructor(options: TypeaheadOptions = {}) {
    this.#timeout = options.timeout ?? 500;
    this.#lang = options.lang ?? (() => 'tr');
  }

  /** Feed a key event; returns the index of the next matching label, or -1. */
  match(key: string, labels: readonly string[], current: number): number {
    if (key.length !== 1) return -1;
    clearTimeout(this.#timer);
    this.#buffer += key;
    this.#timer = setTimeout(() => (this.#buffer = ''), this.#timeout);
    const lang = this.#lang();
    const needle = this.#buffer.toLocaleLowerCase(lang);
    const repeated = [...needle].every((c) => c === needle[0]);
    const search = repeated ? needle[0]! : needle;
    const start = repeated ? current + 1 : current < 0 ? 0 : current;
    for (let i = 0; i < labels.length; i++) {
      const index = (start + i) % labels.length;
      if (labels[index]!.toLocaleLowerCase(lang).startsWith(search)) return index;
    }
    return -1;
  }

  reset(): void {
    clearTimeout(this.#timer);
    this.#buffer = '';
  }
}

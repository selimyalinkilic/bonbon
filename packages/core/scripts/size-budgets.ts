/**
 * Bundle size budgets and the pure logic that checks them.
 * Sizes are gzip bytes of the code a page loads first: lazy (dynamic import) chunks are not counted.
 *
 * Each budget has a `target` (what we aim for) and a `limit` (what is enforced). A limit
 * above the target is recorded debt: it keeps the size from growing while the target stays visible.
 * Lower it as the code shrinks; never raise it without saying why.
 */

export interface Budget {
  /** Label shown in the report. */
  name: string;
  /** Built file to measure, relative to the package that owns it (`dist/...`). */
  entry: string;
  /** Package directory that owns the entry. */
  pkg: 'core' | 'icons';
  /** Bare imports left out of the measurement (shared runtime, counted separately). */
  external?: readonly (string | RegExp)[];
  /** Measure the file as it is (already one bundle) instead of bundling it first. */
  asIs?: boolean;
  /** Target in bytes. */
  target: number;
  /** Enforced ceiling in bytes (`>= target`). */
  limit: number;
}

export interface Measured {
  budget: Budget;
  bytes: number;
}

export type Verdict = 'ok' | 'debt' | 'fail';

export const KB = 1024;

/** `ok` within the target, `debt` over the target but within the limit, `fail` over the limit. */
export function verdict({ budget, bytes }: Measured): Verdict {
  if (bytes > budget.limit) return 'fail';
  return bytes > budget.target ? 'debt' : 'ok';
}

export function formatBytes(bytes: number): string {
  return bytes >= KB ? `${(bytes / KB).toFixed(1)} KB` : `${bytes} B`;
}

export function formatLine(m: Measured): string {
  const v = verdict(m);
  const mark = v === 'ok' ? 'ok  ' : v === 'debt' ? 'DEBT' : 'FAIL';
  const target = formatBytes(m.budget.target);
  const limit = m.budget.limit > m.budget.target ? `, limit ${formatBytes(m.budget.limit)}` : '';
  return `${mark} ${m.budget.name.padEnd(44)} ${formatBytes(m.bytes).padStart(8)}  (target ${target}${limit})`;
}

/** Structural problems in the budget table itself (limit below target, duplicate names). */
export function lintBudgets(budgets: readonly Budget[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const b of budgets) {
    if (b.limit < b.target) problems.push(`${b.name}: limit is below the target`);
    if (seen.has(b.name)) problems.push(`${b.name}: listed twice`);
    seen.add(b.name);
  }
  return problems;
}

/** Libraries every component shares; they are budgeted on their own, not per component. */
const SHARED = ['lit', /^lit\//, /^@lit\//, /^@lit-labs\//, /^@bonbonui\/icons/] as const;

const COMPONENTS = [
  'accordion',
  'alert',
  'audio',
  'avatar',
  'badge',
  'board',
  'breadcrumbs',
  'button',
  'calendar',
  'card',
  'carousel',
  'celebrate',
  'chat-bubble',
  'checkbox',
  'chip',
  'code',
  'color-picker',
  'combobox',
  'command',
  'compare',
  'context-menu',
  'copy-button',
  'countdown',
  'country-select',
  'date-picker',
  'dialog',
  'divider',
  'download-button',
  'drawer',
  'empty-state',
  'field-group',
  'file-drop',
  'footer',
  'hover-card',
  'icon',
  'indicator',
  'input',
  'kbd',
  'list',
  'loading-dots',
  'marquee',
  'masked-input',
  'menu',
  'navbar',
  'number-field',
  'pagination',
  'password-input',
  'phone-input',
  'pin-input',
  'popover',
  'progress',
  'qr-code',
  'radio',
  'range-slider',
  'rating',
  'scrollspy',
  'segmented',
  'select',
  'sidebar',
  'signature',
  'skeleton',
  'slider',
  'sortable',
  'stat',
  'stepper',
  'sticker',
  'switch',
  'table',
  'tabs',
  'tag-input',
  'textarea',
  'theme-toggle',
  'time-picker',
  'timeline',
  'toast',
  'toolbar',
  'tooltip',
  'tour',
  'tree',
] as const;

/**
 * Components that need more than 6 KB, set close to what they measure (December 2026), so growth
 * shows. One above 9 KB is also listed in `tests/perf/budgets.perf.ts`.
 */
export const COMPONENT_TARGET: Readonly<Record<string, number>> = {
  // the texts of the app in the base class took it over 6 KB
  accordion: 6.5 * KB,
  // two thumbs, and it takes the pointer itself
  'range-slider': 6.5 * KB,
  // bb-copy-button is inside
  code: 8 * KB,
  // bb-button is inside
  tour: 10 * KB,
  // pointer, single clicks, keyboard and announcements
  board: 9.5 * KB,
  // position, volume, speed and the waveform
  audio: 8 * KB,
  // drawing, a typed name and the form
  signature: 7 * KB,
  // bb-input is inside
  'time-picker': 12 * KB,
  // bb-drawer is inside
  sidebar: 9 * KB,
  // bb-menu is inside
  'context-menu': 9 * KB,
  // pointer, keyboard and announcements
  sortable: 7 * KB,
  // sorting and selection
  table: 8 * KB,
  // bb-dialog and bb-kbd are inside
  command: 9 * KB,
  // scrolling, dots and arrows
  carousel: 7 * KB,
  // bb-input is inside
  'color-picker': 12 * KB,
  // bb-input and bb-calendar are inside
  'date-picker': 15 * KB,
  // month grid, date arithmetic and three views
  calendar: 9 * KB,
  // Built on bb-input and bb-chip.
  'tag-input': 9 * KB,
  // Contains bb-combobox and bb-select.
  'country-select': 16 * KB,
  // Built on bb-input, with the dial codes of all countries and a list of its own.
  'phone-input': 13 * KB,
  // Built on bb-input, whose code it carries.
  'pin-input': 9 * KB,
  // Built on bb-input, whose code it carries.
  'password-input': 9 * KB,
  // Built on bb-input, whose code it carries.
  'masked-input': 9 * KB,
  // Shares the module of bb-select for bb-option, the bb-input styles and bb-chip.
  combobox: 14 * KB,
  dialog: 9 * KB,
  drawer: 9 * KB,
  // Carries the bb-input styles.
  'file-drop': 9 * KB,
  // 6.0 KB with the language handling of the base class, and the base of the other text fields.
  input: 7 * KB,
  menu: 9 * KB,
  // Carries the bb-input styles, and reads and writes numbers per language on top.
  'number-field': 9 * KB,
  select: 9 * KB,
  toast: 9 * KB,
};

export function componentBudgets(limits: Readonly<Record<string, number>> = {}): Budget[] {
  return COMPONENTS.map((name) => {
    const target = COMPONENT_TARGET[name] ?? 6 * KB;
    return {
      name: `bb-${name} (without Lit and icons)`,
      entry: `dist/components/${name}/index.js`,
      pkg: 'core' as const,
      external: SHARED,
      target,
      limit: limits[name] ?? target,
    };
  });
}

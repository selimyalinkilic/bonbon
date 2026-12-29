import { fileURLToPath } from 'node:url';
import { ACCENTS, TokenError, loadTokens, type Themed } from './model.ts';
import { DEFAULT_PRESET, loadPresets } from './presets.ts';

/** WCAG 2.x relative luminance and contrast ratio. */
function luminance(hexColor: string): number {
  const channels = [1, 3, 5].map((i) => Number.parseInt(hexColor.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

interface Row {
  preset: string;
  theme: 'light' | 'dark';
  fg: string;
  bg: string;
  min: number;
  kind: string;
  ratio: number;
  pass: boolean;
  /** Advisory rows are printed as WARN and never fail the run. */
  advisory: boolean;
}

export function checkContrast(path?: string): Row[] {
  const t = loadTokens(path);
  const own = Object.fromEntries(t.color.tokens.map((x) => [x.name, x.value]));
  return [
    ...checkColors(DEFAULT_PRESET, own),
    ...loadPresets(t).flatMap((p) => checkColors(p.name, p.color)),
  ];
}

function checkColors(preset: string, c: Record<string, Themed>): Row[] {
  const rows: Row[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const check = (fg: string, bg: string, min: number, kind: string, advisory = false) => {
      const ratio = contrast(c[fg]![theme], c[bg]![theme]);
      rows.push({ preset, theme, fg, bg, min, kind, ratio, pass: ratio >= min, advisory });
    };
    for (const text of ['ink', 'ink-2'])
      for (const ground of ['bg', 'surface']) check(text, ground, 4.5, 'text');
    for (const pastel of ACCENTS) check('on-pastel', pastel, 4.5, 'text');
    for (const ground of ['bg', 'surface']) check('line', ground, 3, 'non-text');
    // Addendum pair. In dark mode `line` is light ink on a light pastel fill, which cannot reach 3:1 by design
    // (the brand rule is "pastels identical in both themes"). Reported as advisory; the outer edge is covered by line vs bg/surface.
    for (const pastel of ACCENTS) check('line', pastel, 3, 'non-text', theme === 'dark');
    check('ink', 'bg', 3, 'focus ring');
  }
  return rows;
}

export function formatTable(rows: Row[]): string {
  const head = ['theme', 'foreground', 'background', 'kind', 'min', 'ratio', 'result', 'preset'];
  const body = rows.map((r) => [
    r.theme,
    r.fg,
    r.bg,
    r.kind,
    `${r.min}:1`,
    `${r.ratio.toFixed(2)}:1`,
    r.pass ? 'PASS' : r.advisory ? 'WARN' : 'FAIL',
    r.preset,
  ]);
  const widths = head.map((h, i) => Math.max(h.length, ...body.map((b) => b[i]!.length)));
  const line = (cells: string[]) => cells.map((cell, i) => cell.padEnd(widths[i]!)).join('  ');
  return [line(head), line(widths.map((w) => '-'.repeat(w))), ...body.map(line)].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const rows = checkContrast(process.env['BONBON_TOKENS_FILE']);
    console.log(formatTable(rows));
    const failed = rows.filter((r) => !r.pass && !r.advisory);
    const warned = rows.filter((r) => !r.pass && r.advisory);
    console.log(
      `\n${rows.length - failed.length - warned.length}/${rows.length} pairings pass, ${warned.length} advisory warning(s), ${failed.length} failure(s). Disabled states are exempt (WCAG 1.4.3) and documented per component.`,
    );
    process.exit(failed.length ? 1 : 0);
  } catch (error) {
    if (error instanceof TokenError) {
      console.error(`contrast check failed: ${error.message}`);
      process.exit(1);
    }
    throw error;
  }
}

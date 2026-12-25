/** Loads and validates the accessibility folder and renders the public conformance report. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Ajv } from 'ajv';
import { parse } from 'yaml';

import { criteria } from './wcag.ts';

const RESULTS = ['supports', 'partially supports', 'does not support', 'not applicable'] as const;

export interface Conformance {
  version: string;
  reviewed: string;
  methods: string[];
  pending: string[];
  issues: string[];
  criteria: Record<string, { result: (typeof RESULTS)[number]; remarks: string }>;
}

export interface ScreenReaderResults {
  version: string;
  date: string;
  runs: {
    screenReader: string;
    browser: string;
    os: string;
    cells: { tag: string; result: 'pass' | 'fail' | 'known issue'; notes?: string }[];
  }[];
}

export interface Report extends Conformance {
  screenReaders?: ScreenReaderResults;
}

export interface ElementRow {
  tag: string;
  slug: string;
  pattern: string;
  keys: string[];
}

/** Parses the yaml; throws one error that lists every problem. */
export function parseConformance(text: string): Conformance {
  const data = parse(text) as Conformance;
  const problems: string[] = [];
  if (!/^\d+\.\d+\.\d+$/.test(data.version)) problems.push('version is not x.y.z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.reviewed)) problems.push('reviewed is not a date');
  for (const key of ['methods', 'pending', 'issues'] as const)
    if (!Array.isArray(data[key])) problems.push(`${key} is not a list`);
  for (const [id, row] of Object.entries(data.criteria ?? {})) {
    if (!criteria[id]) problems.push(`unknown criterion ${id}`);
    if (!RESULTS.includes(row.result)) problems.push(`${id}: unknown result "${row.result}"`);
    if (!row.remarks) problems.push(`${id}: no remarks`);
  }
  for (const id of Object.keys(criteria))
    if (!data.criteria?.[id]) problems.push(`criterion ${id} is missing`);
  if (problems.length) throw new Error(`conformance.yaml:\n  ${problems.join('\n  ')}`);
  return data;
}

/** Reads the folder. Screen reader results are optional, but must match the schema and version. */
export function loadReport(dir: string): Report {
  const report: Report = parseConformance(readFileSync(join(dir, 'conformance.yaml'), 'utf8'));
  const schema = JSON.parse(readFileSync(join(dir, 'results.schema.json'), 'utf8')) as object;
  const validate = new Ajv({ allErrors: true }).compile<ScreenReaderResults>(schema);
  const results = join(dir, 'results');
  for (const name of existsSync(results) ? readdirSync(results) : []) {
    if (!name.endsWith('.json')) continue;
    const data: unknown = JSON.parse(readFileSync(join(results, name), 'utf8'));
    if (!validate(data))
      throw new Error(`results/${name}: ${new Ajv().errorsText(validate.errors)}`);
    if (`${data.version}.json` !== name) throw new Error(`results/${name}: version does not match`);
    if (data.version === report.version) report.screenReaders = data;
  }
  return report;
}

const row = (cells: string[]): string => `| ${cells.join(' | ')} |`;
const table = (head: string[], rows: string[][]): string =>
  [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
const list = (items: string[]): string => items.map((item) => `- ${item}`).join('\n');
const sentence = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export function renderReport(report: Report, elements: ElementRow[]): string {
  const runs = report.screenReaders?.runs ?? [];
  const screenReaders = runs.length
    ? table(
        ['Screen reader', 'Browser', 'System', 'Passed', 'Not passed'],
        runs.map((run) => [
          run.screenReader,
          run.browser,
          run.os,
          `${run.cells.filter((cell) => cell.result === 'pass').length} of ${run.cells.length}`,
          run.cells
            .filter((cell) => cell.result !== 'pass')
            .map((cell) => `\`${cell.tag}\` (${cell.result}${cell.notes ? `: ${cell.notes}` : ''})`)
            .join(', ') || 'none',
        ]),
      )
    : `No screen reader pass has been recorded for ${report.version}.`;
  return `---
title: 'Conformance report'
description: 'How bonbonUI meets WCAG 2.2 level A and AA, criterion by criterion.'
---

Version ${report.version}, reviewed ${report.reviewed}. Standard: WCAG 2.2 level A and AA, plus 2.3.3 and 2.4.13 from level AAA. This is a self-assessment in the style of a VPAT, not a certification. It covers the components used as documented, not the pages you build with them.

## How it was checked

${list(report.methods)}

${report.pending.length ? `## Not checked yet\n\n${list(report.pending)}\n` : ''}
## Criteria

${table(
  ['Criterion', 'Level', 'Result', 'Remarks'],
  Object.entries(criteria).map(([id, { level, name }]) => {
    const entry = report.criteria[id]!;
    return [`${id} ${name}`, level, sentence(entry.result), entry.remarks];
  }),
)}

## Components

${table(
  ['Element', 'Pattern', 'Keys'],
  elements.map((el) => [
    `[\`${el.tag}\`](/components/${el.slug}/)`,
    el.pattern,
    el.keys.map((key) => `\`${key}\``).join(', ') || 'none',
  ]),
)}

## Screen readers

${screenReaders}

## Known issues

${list(report.issues)}
`;
}

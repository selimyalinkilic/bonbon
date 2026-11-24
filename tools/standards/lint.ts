/** Runs the standards ESLint config over a set of files (used by the runner and self-tests). */
import { ESLint } from 'eslint';

import { plugin as base } from '../eslint-rules/index.ts';

import { standaloneConfig } from './eslint-config.ts';

export interface LintFinding {
  file: string;
  line: number;
  rule: string;
  message: string;
}

export async function lintFiles(files: string[]): Promise<LintFinding[]> {
  const eslint = new ESLint({
    cwd: process.cwd(),
    overrideConfigFile: true,
    overrideConfig: standaloneConfig(base as never, ['**/*.ts', '**/*.js']),
    // Fixtures and sources are linted by explicit path; ignore nothing.
    ignore: false,
  });
  const results = await eslint.lintFiles(files);
  return results.flatMap((r) =>
    r.messages.map((m) => ({
      file: r.filePath,
      line: m.line,
      rule: m.ruleId ?? 'parse',
      message: m.message,
    })),
  );
}

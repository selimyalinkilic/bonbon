import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestContext } from 'node:test';

import { run } from '../src/cli.js';
import type { Ask } from '../src/io.js';

export interface Result {
  code: number;
  out: string;
  err: string;
  exec: string[];
}

/** Runs the tool in `cwd`. A package manager is never started: the calls are kept. */
export async function bonbon(
  cwd: string,
  args: string[],
  more: { ask?: Ask; env?: Record<string, string>; exit?: number } = {},
): Promise<Result> {
  const result: Result = { code: 0, out: '', err: '', exec: [] };
  result.code = await run(args, {
    cwd,
    env: more.env ?? {},
    stdout: (text) => (result.out += text),
    stderr: (text) => (result.err += text),
    exec: (command, rest) => {
      result.exec.push([command, ...rest].join(' '));
      return more.exit ?? 0;
    },
    ...(more.ask ? { ask: more.ask } : {}),
  });
  return result;
}

export function folder(t: TestContext): string {
  const dir = mkdtempSync(join(tmpdir(), 'bonbon-create-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

export const filesIn = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((one) => one.isFile())
    .map((one) => join(one.parentPath, one.name).slice(dir.length + 1))
    .sort();

export const read = (...path: string[]): string => readFileSync(join(...path), 'utf8');

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { run } from '../src/cli.js';

export const cliRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export interface Result {
  code: number;
  out: string;
  err: string;
  exec: [string, string[]][];
}

/** Runs the CLI in-process in `cwd`. The package manager is never spawned: calls are recorded. */
export function bonbon(cwd: string, ...argv: string[]): Result {
  let out = '';
  let err = '';
  const exec: [string, string[]][] = [];
  const code = run(argv, {
    cwd,
    env: {},
    stdout: (t) => (out += t),
    stderr: (t) => (err += t),
    exec: (command, args) => {
      exec.push([command, args]);
      return 0;
    },
  });
  return { code, out, err, exec };
}

export function write(root: string, file: string, text: string): void {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
}

export interface FakeProject {
  dir: string;
  cleanup: () => void;
}

/** A project directory shaped like a fresh `npm create vite` app. No network, no install. */
export function fakeVite(
  options: { deps?: Record<string, string>; packageManager?: string; entry?: string } = {},
): FakeProject {
  const dir = mkdtempSync(join(tmpdir(), 'bonbon-cli-'));
  write(
    dir,
    'package.json',
    JSON.stringify({
      name: 'fixture-app',
      private: true,
      type: 'module',
      ...(options.packageManager ? { packageManager: options.packageManager } : {}),
      dependencies: options.deps ?? {},
      devDependencies: { vite: '^8.0.0', typescript: '^7.0.0' },
    }),
  );
  const entry = options.entry ?? 'src/main.ts';
  write(
    dir,
    'index.html',
    `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>Fixture</title>\n  </head>\n  <body>\n    <div id="app"></div>\n    <script type="module" src="/${entry}"></script>\n  </body>\n</html>\n`,
  );
  write(dir, entry, `document.querySelector('#app')!.textContent = 'hello';\n`);
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

/** Lets a fixture resolve `lit` and the compiler from this package's dev dependencies. */
export function linkNodeModules(dir: string): void {
  if (!existsSync(join(dir, 'node_modules'))) {
    symlinkSync(join(cliRoot, 'node_modules'), join(dir, 'node_modules'), 'dir');
  }
}

/** `tsc --noEmit` over `src/` of a fixture. Returns the compiler output ('' when it compiles). */
export function typecheck(dir: string): string {
  linkNodeModules(dir);
  // The icon types come from @bonbon-ui/icons, which a consumer installs; stub them here.
  write(dir, 'stubs/icons-types.d.ts', 'export type IconName = string;\n');
  write(
    dir,
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        target: 'ES2023',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'Bundler',
        strict: true,
        noUncheckedIndexedAccess: true,
        noImplicitOverride: true,
        verbatimModuleSyntax: true,
        isolatedModules: true,
        erasableSyntaxOnly: true,
        useDefineForClassFields: false,
        skipLibCheck: true,
        noEmit: true,
        types: [],
        paths: { '@bonbon-ui/icons/types': ['./stubs/icons-types.d.ts'] },
      },
      include: ['src', 'stubs'],
    }),
  );
  try {
    execFileSync(join(cliRoot, 'node_modules', '.bin', 'tsc'), ['-p', 'tsconfig.json'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    return '';
  } catch (error) {
    const e = error as { stdout?: string; stderr?: string };
    return `${e.stdout ?? ''}${e.stderr ?? ''}` || 'tsc failed';
  }
}

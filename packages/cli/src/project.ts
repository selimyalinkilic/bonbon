import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { CliError } from './errors.js';

export interface PackageJson {
  name?: string;
  version?: string;
  packageManager?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';
export type Framework = 'react' | 'vue' | 'svelte' | 'angular' | 'solid' | 'vanilla';

const WRAPPERS: Record<Exclude<Framework, 'vanilla'>, string> = {
  react: '@bonbon-ui/react',
  vue: '@bonbon-ui/vue',
  svelte: '@bonbon-ui/svelte',
  angular: '@bonbon-ui/angular',
  solid: '@bonbon-ui/solid',
};

export function readPackageJson(cwd: string): PackageJson {
  const file = join(cwd, 'package.json');
  if (!existsSync(file)) {
    throw new CliError(
      `No package.json found in ${cwd}. Run bonbon from the root of your project (or pass --cwd <dir>).`,
    );
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as PackageJson;
  } catch (error) {
    throw new CliError(`Could not parse ${file}: ${(error as Error).message}`);
  }
}

export function allDeps(pkg: PackageJson): Record<string, string> {
  return { ...pkg.peerDependencies, ...pkg.devDependencies, ...pkg.dependencies };
}

export function detectPackageManager(
  cwd: string,
  pkg: PackageJson,
  env: Record<string, string | undefined>,
): PackageManager {
  const declared = pkg.packageManager?.split('@')[0];
  if (declared === 'pnpm' || declared === 'yarn' || declared === 'bun' || declared === 'npm') {
    return declared;
  }
  if (existsSync(join(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(join(cwd, 'yarn.lock'))) return 'yarn';
  if (existsSync(join(cwd, 'bun.lock')) || existsSync(join(cwd, 'bun.lockb'))) return 'bun';
  if (existsSync(join(cwd, 'package-lock.json'))) return 'npm';
  const agent = env['npm_config_user_agent']?.split('/')[0];
  if (agent === 'pnpm' || agent === 'yarn' || agent === 'bun') return agent;
  return 'npm';
}

export function installCommand(pm: PackageManager, packages: string[]): [string, string[]] {
  return [pm, [pm === 'npm' ? 'install' : 'add', ...packages]];
}

export function detectFramework(pkg: PackageJson): Framework {
  const deps = allDeps(pkg);
  if (deps['react']) return 'react';
  if (deps['vue']) return 'vue';
  if (deps['svelte']) return 'svelte';
  if (deps['@angular/core']) return 'angular';
  if (deps['solid-js']) return 'solid';
  return 'vanilla';
}

export function wrapperPackage(framework: Framework): string | undefined {
  return framework === 'vanilla' ? undefined : WRAPPERS[framework];
}

const SSR_MARKERS = [
  'next',
  'nuxt',
  '@sveltejs/kit',
  'astro',
  '@remix-run/node',
  '@react-router/node',
  '@angular/ssr',
  '@lit-labs/ssr',
  '@solidjs/start',
  '@tanstack/react-start',
];

/** The framework dependency that makes this an SSR project, if any. */
export function detectSsr(pkg: PackageJson): string | undefined {
  const deps = allDeps(pkg);
  return SSR_MARKERS.find((name) => deps[name] !== undefined);
}

const ENTRY_CANDIDATES = [
  'src/main.ts',
  'src/main.tsx',
  'src/main.js',
  'src/main.jsx',
  'src/index.ts',
  'src/index.tsx',
  'src/index.js',
  'src/index.jsx',
  'app/layout.tsx',
  'app/layout.jsx',
  'src/app/layout.tsx',
  'src/routes/+layout.svelte',
  'src/entry-client.ts',
  'src/entry-client.tsx',
  'app/entry.client.tsx',
  'src/layouts/Layout.astro',
  'src/app/app.config.ts',
  'src/main.server.ts',
];

/** The module that imports first on the client: the script of index.html, else a known entry file. */
export function findEntry(cwd: string): string | undefined {
  const htmlFile = join(cwd, 'index.html');
  if (existsSync(htmlFile)) {
    const html = readFileSync(htmlFile, 'utf8');
    const tag = /<script\b[^>]*\btype=["']module["'][^>]*>/i.exec(html)?.[0];
    const src = tag ? /\bsrc=["']([^"']+)["']/i.exec(tag)?.[1] : undefined;
    if (src && !/^[a-z]+:\/\//i.test(src)) {
      const rel = src.replace(/^\//, '');
      if (existsSync(join(cwd, rel))) return rel;
    }
  }
  return ENTRY_CANDIDATES.find((candidate) => existsSync(join(cwd, candidate)));
}

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  'out',
  '.git',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.output',
  '.astro',
  '.turbo',
  'coverage',
]);
const SCAN_EXT = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|css|scss|html|mdx)$/;

/** Project source files (relative paths, posix separators), skipping dependencies and build output. */
export function listSourceFiles(cwd: string, maxFiles = 4000): string[] {
  const found: string[] = [];
  const walk = (dir: string, depth: number): void => {
    if (depth > 8 || found.length >= maxFiles) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') && entry.isDirectory()) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full, depth + 1);
      } else if (SCAN_EXT.test(entry.name) && statSync(full).size < 512 * 1024) {
        found.push(relative(cwd, full).split(sep).join('/'));
      }
    }
  };
  walk(cwd, 0);
  return found.sort();
}

/** Import specifiers (`from 'x'`, `import 'x'`, `import('x')`, `@import 'x'`, `href="x"`) in file order. */
export function importSpecifiers(text: string): { spec: string; index: number }[] {
  const out: { spec: string; index: number }[] = [];
  const re =
    /(?:\bfrom|\bimport|@import(?:\s+url\()?|\burl\()\s*\(?\s*(['"])([^'"]+)\1|\bhref=(['"])([^'"]+)\3/g;
  for (const m of text.matchAll(re))
    out.push({ spec: (m[2] ?? m[4]) as string, index: m.index ?? 0 });
  return out;
}

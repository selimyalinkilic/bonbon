import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import type { Io } from '../io.js';
import {
  allDeps,
  detectSsr,
  importSpecifiers,
  listSourceFiles,
  readPackageJson,
  type PackageJson,
} from '../project.js';
import { loadRegistry } from '../registry.js';

export const DOCTOR_HELP = `Usage: bonbon doctor

Checks that the tokens CSS is imported, that the installed Bonbon packages have the same version,
and, in SSR projects, that hydration support is imported before the components.
Exits with 1 when a check fails.
`;

type Level = 'pass' | 'warn' | 'fail';
interface Result {
  level: Level;
  title: string;
  detail: string;
}

const HYDRATE_SPECS = [
  'bonbon-ui/ssr/hydrate-support',
  '@lit-labs/ssr-client/lit-element-hydrate-support.js',
];
/** `bonbon-ui` subpaths that are not component modules. */
const NON_COMPONENT =
  /^bonbon-ui\/(?:internal|ssr|motion|theme-init|styles|cdn|custom-elements\.json)/;
const WRAPPER = /^@bonbon-ui\/(?:react|vue|svelte|angular|solid)(?:\/|$)/;

const isComponentImport = (spec: string): boolean =>
  spec === 'bonbon-ui' ||
  (spec.startsWith('bonbon-ui/') && !NON_COMPONENT.test(spec)) ||
  WRAPPER.test(spec);

function installedVersion(cwd: string, name: string): string | undefined {
  const file = join(cwd, 'node_modules', ...name.split('/'), 'package.json');
  if (!existsSync(file)) return undefined;
  try {
    return (JSON.parse(readFileSync(file, 'utf8')) as PackageJson).version;
  } catch {
    return undefined;
  }
}

function checkTokens(files: Map<string, string>): Result {
  const title = 'Tokens CSS';
  const find = (needle: string): string | undefined =>
    [...files].find(([, text]) => importSpecifiers(text).some((i) => i.spec.includes(needle)))?.[0];
  const tokens = find('@bonbon-ui/tokens/tokens.css');
  const themes = find('@bonbon-ui/tokens/themes.css');
  if (!tokens) {
    return {
      level: 'fail',
      title,
      detail:
        "No import of @bonbon-ui/tokens/tokens.css found. Add import '@bonbon-ui/tokens/tokens.css'; to your entry file (bonbon init does this).",
    };
  }
  if (!themes) {
    return {
      level: 'warn',
      title,
      detail: `tokens.css is imported in ${tokens}, but @bonbon-ui/tokens/themes.css is not. Accent, motion, radius and depth need it.`,
    };
  }
  return { level: 'pass', title, detail: `tokens.css in ${tokens}, themes.css in ${themes}` };
}

function checkVersions(cwd: string, pkg: PackageJson, cliVersion: string): Result {
  const title = 'Package versions';
  const deps = allDeps(pkg);
  const names = Object.keys(deps).filter((n) => n === 'bonbon-ui' || n.startsWith('@bonbon-ui/'));
  const found = names
    .filter((n) => n !== '@bonbon-ui/cli')
    .map((name) => {
      const installed = installedVersion(cwd, name);
      const declared = (deps[name] ?? '').replace(/^[\^~>=<\s]+/, '');
      const version = installed ?? (/^\d/.test(declared) ? declared : undefined);
      return { name, version };
    });
  if (found.length === 0) {
    return { level: 'fail', title, detail: 'bonbon-ui is not in package.json. Run: bonbon init' };
  }
  if (!found.some((f) => f.name === 'bonbon-ui')) {
    return {
      level: 'fail',
      title,
      detail: 'bonbon-ui is not in package.json, but other Bonbon packages are. Install bonbon-ui.',
    };
  }
  const known = found.filter((f) => f.version !== undefined);
  const versions = new Set(known.map((f) => f.version));
  const list = known.map((f) => `${f.name}@${f.version}`).join(', ');
  if (versions.size > 1) {
    return {
      level: 'fail',
      title,
      detail: `Bonbon packages must share one version, found: ${list}. Align them in package.json and reinstall.`,
    };
  }
  const only = [...versions][0];
  if (only !== undefined && cliVersion !== '0.0.0' && cliVersion !== only) {
    return {
      level: 'warn',
      title,
      detail: `Packages are aligned (${list}), but this CLI is ${cliVersion}. Run the CLI of the same version.`,
    };
  }
  return {
    level: 'pass',
    title,
    detail:
      known.length > 0
        ? `aligned: ${list}`
        : 'declared with workspace or catalog ranges; nothing to compare',
  };
}

function checkHydration(files: Map<string, string>, ssr: string | undefined): Result {
  const title = 'Hydration support';
  if (!ssr) return { level: 'pass', title, detail: 'not an SSR project, nothing to check' };
  let hydrateIn: string | undefined;
  const componentFiles: string[] = [];
  for (const [file, text] of files) {
    const imports = importSpecifiers(text);
    const hydrate = imports.find((i) => HYDRATE_SPECS.includes(i.spec));
    const component = imports.find((i) => isComponentImport(i.spec));
    if (hydrate) hydrateIn ??= file;
    if (component) componentFiles.push(file);
    if (hydrate && component && component.index < hydrate.index) {
      return {
        level: 'fail',
        title,
        detail: `${file} imports '${component.spec}' before the hydration support. Move import 'bonbon-ui/ssr/hydrate-support'; above every component import.`,
      };
    }
  }
  if (componentFiles.length === 0) {
    return { level: 'pass', title, detail: `${ssr} project, no component imports yet` };
  }
  if (!hydrateIn) {
    return {
      level: 'fail',
      title,
      detail: `${ssr} project imports components (${componentFiles[0]}) but never imports hydration support. Add import 'bonbon-ui/ssr/hydrate-support'; before the component imports on the client.`,
    };
  }
  const apart = componentFiles.filter((f) => f !== hydrateIn);
  if (apart.length > 0) {
    return {
      level: 'warn',
      title,
      detail: `Hydration support is imported in ${hydrateIn}, components in ${apart[0]}. Make sure the first one loads first on the client.`,
    };
  }
  return { level: 'pass', title, detail: `imported before the components in ${hydrateIn}` };
}

export function runDoctor(args: string[], io: Io, cliVersion: string): number {
  const { values } = parseArgs({
    args,
    options: { help: { type: 'boolean', short: 'h', default: false } },
  });
  if (values.help) {
    io.stdout(DOCTOR_HELP);
    return 0;
  }
  loadRegistry();
  const pkg = readPackageJson(io.cwd);
  const files = new Map<string, string>();
  for (const rel of listSourceFiles(io.cwd))
    files.set(rel, readFileSync(join(io.cwd, rel), 'utf8'));

  const results = [
    checkTokens(files),
    checkVersions(io.cwd, pkg, cliVersion),
    checkHydration(files, detectSsr(pkg)),
  ];
  const label: Record<Level, string> = { pass: 'PASS', warn: 'WARN', fail: 'FAIL' };
  for (const r of results) io.stdout(`${label[r.level]}  ${r.title}: ${r.detail}\n`);
  const failed = results.filter((r) => r.level === 'fail').length;
  const warned = results.filter((r) => r.level === 'warn').length;
  io.stdout(
    failed > 0
      ? `\n${failed} check(s) failed${warned ? `, ${warned} warning(s)` : ''}.\n`
      : `\nAll checks passed${warned ? ` with ${warned} warning(s)` : ''}.\n`,
  );
  return failed > 0 ? 1 : 0;
}

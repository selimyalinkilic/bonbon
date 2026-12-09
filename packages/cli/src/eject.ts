import { posix } from 'node:path';

import { CliError } from './errors.js';
import type { Registry } from './registry.js';

export interface PlannedFile {
  /** Path below the target directory, for example `switch/class.ts`. */
  dest: string;
  content: string;
  /** `component`: a file of a requested component. `dependency`/`shared`: copied once, never overwritten. */
  kind: 'component' | 'dependency' | 'shared';
}

export interface EjectPlan {
  files: PlannedFile[];
  /** Components copied, requested ones first. */
  components: string[];
  tags: string[];
  /** Bare packages the copied code imports. */
  packages: string[];
  warnings: string[];
}

const SPEC = /(\bfrom|\bimport)(\s*\(?\s*)(['"])([^'"]+)\3/g;
export const PREFIX_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const SHARED_DIR = '_shared';

function destOf(srcPath: string): string {
  return /^components\//.test(srcPath)
    ? srcPath.slice('components/'.length)
    : `${SHARED_DIR}/${srcPath}`;
}

function relativeSpec(fromDest: string, toDest: string): string {
  const rel = posix.relative(posix.dirname(fromDest), toDest).replace(/\.ts$/, '.js');
  return rel.startsWith('.') ? rel : `./${rel}`;
}

/** Closure of requested components over their component dependencies, requested ones first. */
export function resolveComponents(reg: Registry, requested: string[]): string[] {
  const order: string[] = [];
  const visit = (name: string): void => {
    if (order.includes(name)) return;
    order.push(name);
    for (const dep of reg.components[name]?.deps ?? []) visit(dep);
  };
  requested.forEach(visit);
  return order;
}

export function unknownComponentMessage(reg: Registry, name: string): string {
  const names = Object.keys(reg.components);
  const close = names.find((n) => n.startsWith(name) || name.startsWith(n) || n.includes(name));
  const hint = close ? ` Did you mean "${close}"?` : '';
  return `Unknown component "${name}".${hint} Available: ${names.join(', ')}.`;
}

/** Computes every file `bonbon add <names> --eject` writes, with imports rewritten to local files. */
export function planEject(reg: Registry, requested: string[], prefix?: string): EjectPlan {
  for (const name of requested) {
    if (!reg.components[name]) throw new CliError(unknownComponentMessage(reg, name));
  }
  if (prefix !== undefined && !PREFIX_PATTERN.test(prefix)) {
    throw new CliError(
      `Invalid --prefix "${prefix}". Use lowercase letters, digits and dashes, starting with a letter (for example "my").`,
    );
  }
  const components = resolveComponents(reg, requested);

  // Tag renaming only touches the ejected component files, never the shared ones.
  const tagMap = new Map<string, string>();
  if (prefix !== undefined) {
    for (const name of components) {
      for (const tag of reg.components[name]?.tags ?? [])
        tagMap.set(tag, `${prefix}-${tag.replace(/^bb-/, '')}`);
    }
  }
  const tagPattern =
    tagMap.size > 0
      ? new RegExp(
          `(?<![\\w-])(${[...tagMap.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\w-])`,
          'g',
        )
      : undefined;

  const out = new Map<string, PlannedFile>();
  const warnings: string[] = [];
  const packages = new Set<string>();
  const iconsToCopy = new Set<string>();

  const rewrite = (srcPath: string, text: string, dest: string, renameTags: boolean): string => {
    let next = text.replace(SPEC, (whole, kw: string, gap: string, quote: string, spec: string) => {
      if (spec.startsWith('.')) {
        const target = posix
          .normalize(posix.join(posix.dirname(srcPath), spec))
          .replace(/\.js$/, '.ts');
        return `${kw}${gap}${quote}${relativeSpec(dest, destOf(target))}${quote}`;
      }
      const icon = /^@bonbon-ui\/icons\/icons\/(.+)\.js$/.exec(spec)?.[1];
      if (icon !== undefined) {
        if (reg.icons[icon] !== undefined) {
          iconsToCopy.add(icon);
          return `${kw}${gap}${quote}${relativeSpec(dest, `${SHARED_DIR}/icons/${icon}.ts`)}${quote}`;
        }
        warnings.push(
          `Icon "${icon}" could not be copied; it is still imported from @bonbon-ui/icons.`,
        );
      }
      return whole;
    });
    if (renameTags && tagPattern) next = next.replace(tagPattern, (tag) => tagMap.get(tag) ?? tag);
    return next;
  };

  components.forEach((name) => {
    const entry = reg.components[name];
    if (!entry) return;
    const kind = requested.includes(name) ? 'component' : 'dependency';
    for (const src of entry.files) {
      const dest = destOf(src);
      if (out.has(dest)) continue;
      const text = reg.files[src];
      if (text === undefined)
        throw new CliError(`The registry is incomplete: ${src} is missing. Rebuild the CLI.`);
      const isComponentFile = src.startsWith('components/');
      out.set(dest, {
        dest,
        content: rewrite(src, text, dest, isComponentFile),
        kind: isComponentFile ? kind : 'shared',
      });
    }
    entry.packages.forEach((p) => packages.add(p));
  });

  for (const icon of iconsToCopy) {
    const dest = `${SHARED_DIR}/icons/${icon}.ts`;
    out.set(dest, { dest, content: reg.icons[icon] as string, kind: 'shared' });
  }

  const tags = components.flatMap((name) =>
    (reg.components[name]?.tags ?? []).map((t) => tagMap.get(t) ?? t),
  );
  return {
    files: [...out.values()].sort((a, b) => a.dest.localeCompare(b.dest)),
    components,
    tags,
    packages: [...packages].sort(),
    warnings: [...new Set(warnings)],
  };
}

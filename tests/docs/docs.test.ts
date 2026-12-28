import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';

import { loadElements, type DocElement } from '../../apps/docs/scripts/cem.ts';

/**
 * Docs and skill truth (T-34). The generated llms files, the consumer skill and the docs pages
 * must agree with the Custom Elements Manifest, the token build and the packages' `exports`:
 * every tag, data-state value and token is documented, every internal link resolves and every
 * import path shown to a consumer exists. Needs `pnpm build` first (manifest, tokens), like test:ssr.
 */

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const docsDir = join(root, 'apps/docs/src/content/docs');
const publicDir = join(root, 'apps/docs/public');
const skillFile = join(root, 'packages/core/skills/bonbon-ui/SKILL.md');
const read = (path: string) => readFileSync(path, 'utf8');

let out = '';
let elements: DocElement[] = [];
let llmsFull = '';
let llms = '';
let skill = '';

before(() => {
  out = mkdtempSync(join(tmpdir(), 'bonbon-docs-truth-'));
  const run = spawnSync('pnpm', ['exec', 'tsx', 'tools/codegen/src/run.ts', 'llms', '--out', out], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(run.status, 0, `codegen llms failed: ${run.stderr}`);
  elements = loadElements();
  llmsFull = read(join(out, 'llms-full.txt'));
  llms = read(join(out, 'llms.txt'));
  skill = read(skillFile);
});
after(() => rmSync(out, { recursive: true, force: true }));

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full, ext) : ext.test(name) ? [full] : [];
  });
}
const pages = () => files(docsDir, /\.mdx?$/);
const rel = (file: string) => file.slice(root.length + 1);

/** Token names the build defines (`--bb-*: value;` in tokens.css and themes.css). */
function tokenNames(): string[] {
  const names = new Set<string>();
  for (const f of ['tokens.css', 'themes.css'])
    for (const m of read(join(root, 'packages/tokens/dist', f)).matchAll(
      /^\s*(--bb-[a-z0-9-]+)\s*:/gm,
    ))
      names.add(m[1] ?? '');
  return [...names];
}

describe('every element is documented', () => {
  it('has all elements to document', () => {
    assert.ok(elements.length >= 20, `only ${elements.length} elements in the manifest`);
  });

  it('lists every tag in llms.txt and gives it a section in llms-full.txt', () => {
    for (const el of elements) {
      assert.ok(llms.includes(el.tag), `llms.txt misses ${el.tag}`);
      assert.match(
        llmsFull,
        new RegExp(`^## ${el.tag}$`, 'm'),
        `llms-full.txt has no ${el.tag} section`,
      );
    }
  });

  it('lists every tag in the consumer skill', () => {
    for (const el of elements) assert.ok(skill.includes(`\`${el.tag}\``), `skill misses ${el.tag}`);
  });

  it('names exactly the data-state values of each element in its llms-full.txt section and in the skill', () => {
    const sections = new Map(
      llmsFull
        .split(/^## (?=bb-)/m)
        .slice(1)
        .map((section) => [section.split('\n')[0] ?? '', section] as const),
    );
    for (const el of elements) {
      // A state entry such as `none (the selection is ...)` says the element keeps none.
      const states = el.states.filter((state) => /^[a-z]+$/.test(state));
      const listed = /^data-state values: (.+)\.$/m.exec(sections.get(el.tag) ?? '')?.[1];
      assert.deepEqual(
        listed?.split(', ') ?? [],
        states,
        `llms-full.txt data-state values of ${el.tag}`,
      );
      for (const state of states)
        assert.ok(skill.includes(`\`${state}\``), `skill misses ${state} (${el.tag})`);
    }
  });

  it('has a docs page source for every tag', () => {
    const slugs = new Set(pages().map((f) => rel(f)));
    for (const el of elements) {
      const hit = [...slugs].some(
        (p) => p.includes(`components/${el.slug}.`) || p.includes(`components/${el.slug}/`),
      );
      assert.ok(hit, `no page under apps/docs/src/content/docs/components for ${el.tag}`);
    }
  });
});

describe('every token is documented', () => {
  it('finds the tokens to check', () => {
    assert.ok(tokenNames().length > 50, `only ${tokenNames().length} tokens found`);
  });

  it('documents every token of the build: a row in llms-full.txt, its type style, or a docs page', () => {
    const prose = pages().map(read).join('\n');
    const row = (name: string) => llmsFull.includes(`| \`${name}\` |`);
    const missing = tokenNames().filter((full) => {
      const name = full.slice('--bb-'.length);
      const style = /^(?:text|tracking)-(.+)$/.exec(name)?.[1];
      const family = /^font-(.+)$/.exec(name)?.[1];
      if (row(name)) return false;
      // Type tokens come in style families: `display` documents text-display and tracking-display.
      if (style && row(style)) return false;
      if (family && llmsFull.includes(`| ${family} |`)) return false;
      return !prose.includes(full);
    });
    assert.deepEqual(missing, [], 'tokens documented nowhere');
  });

  it('never names a --bb-* token in the skill or the docs that the build does not define', () => {
    const known = new Set(tokenNames());
    // Component-scoped custom properties (--bb-button-padding-inline) come from the manifest.
    for (const el of elements) for (const p of el.cssProperties) known.add(p.name);
    // These are packages of their own and not in the manifest.
    for (const path of [
      'editor/src/editor',
      'cropper/src/cropper',
      'annotate/src/annotate',
      'hotspots/src/hotspots',
      'hotspots/src/hotspot',
      'form-builder/src/form-view',
      ...['bar-chart', 'line-chart', 'donut-chart', 'sparkline'].map(
        (name) => `charts/src/${name}`,
      ),
    ])
      for (const m of read(join(root, `packages/${path}/class.ts`)).matchAll(
        /@cssprop (--bb-[a-z0-9-]+)/g,
      ))
        known.add(m[1] ?? '');
    const unknown: string[] = [];
    for (const [where, text] of [
      ['skill', skill],
      ['llms-full.txt', llmsFull],
      ...pages().map((f) => [rel(f), read(f)] as const),
    ] as const)
      for (const m of text.matchAll(/--bb-[a-z0-9]+(?:-[a-z0-9]+)*/g))
        if (!known.has(m[0]) && !/-$/.test(m[0])) unknown.push(`${where}: ${m[0]}`);
    assert.deepEqual([...new Set(unknown)].sort(), [], 'unknown tokens');
  });
});

describe('links and imports resolve', () => {
  const routes = (): Set<string> => {
    const set = new Set<string>(['/']);
    for (const f of pages()) {
      const path = f
        .slice(docsDir.length)
        .replace(/\.mdx?$/, '')
        .replace(/\/index$/, '');
      set.add(`${path}/`.replace(/^\/\//, '/'));
    }
    for (const el of elements) set.add(`/components/${el.slug}/`);
    for (const f of files(publicDir, /.*/)) set.add(f.slice(publicDir.length));
    return set;
  };

  it('points every internal docs link at an existing page or file', () => {
    const known = routes();
    const broken: string[] = [];
    for (const f of [...pages(), skillFile]) {
      for (const m of read(f).matchAll(/\]\((\/[^)\s#]*)(?:#[^)]*)?\)/g)) {
        const target = m[1] ?? '';
        if (!known.has(target) && !known.has(`${target}/`) && !known.has(target.replace(/\/$/, '')))
          broken.push(`${rel(f)} -> ${target}`);
      }
    }
    assert.deepEqual(broken, [], 'broken internal links');
  });

  interface Pkg {
    dir: string;
    exports: Record<string, unknown>;
  }

  /** Package name -> directory and `exports`, for every workspace package. */
  function workspacePackages(): Map<string, Pkg> {
    const map = new Map<string, Pkg>();
    for (const group of ['packages', 'apps', 'tools'])
      for (const name of existsSync(join(root, group)) ? readdirSync(join(root, group)) : []) {
        const dir = join(root, group, name);
        if (!existsSync(join(dir, 'package.json'))) continue;
        const pkg = JSON.parse(read(join(dir, 'package.json'))) as {
          name?: string;
          exports?: unknown;
        };
        if (pkg.name && typeof pkg.exports === 'object' && pkg.exports)
          map.set(pkg.name, { dir, exports: pkg.exports as Record<string, unknown> });
      }
    return map;
  }

  /** The file a subpath such as `./button` resolves to, or undefined when `exports` has no such entry. */
  function resolveExport(pkg: Pkg, subpath: string): string | undefined {
    for (const [key, value] of Object.entries(pkg.exports)) {
      const star = key.indexOf('*');
      const match =
        star < 0
          ? key === subpath
            ? ''
            : undefined
          : subpath.startsWith(key.slice(0, star)) && subpath.endsWith(key.slice(star + 1))
            ? subpath.slice(star, subpath.length - (key.length - star - 1))
            : undefined;
      if (match === undefined) continue;
      const target = typeof value === 'string' ? value : (value as { default?: string }).default;
      return target === undefined ? undefined : join(pkg.dir, target.replace('*', match));
    }
    return undefined;
  }

  /**
   * Packages whose `exports` point at a build output that does not exist yet. @bonbon-ui/email still
   * emits only the HTML templates; compiled JS and types are WP-33's job (release engineering).
   * For these the subpath must be declared in `exports`, but the file is not required on disk.
   */
  const UNBUILT = new Set(['@bonbon-ui/email']);

  it('shows consumers only import paths that a package exports and that exist on disk', () => {
    const packages = workspacePackages();
    const bad: string[] = [];
    const sources: [string, string][] = [
      ['skill', skill],
      ['llms-full.txt', llmsFull],
      ...pages().map((f): [string, string] => [rel(f), read(f)]),
    ];
    for (const [where, text] of sources)
      for (const m of text.matchAll(
        /(?:from|import)\s+['"]((?:bonbon-ui|@bonbon-ui\/[a-z-]+)(?:\/[^'"\s]*)?)['"]/g,
      )) {
        const spec = m[1] ?? '';
        const name = spec.startsWith('@')
          ? spec.split('/').slice(0, 2).join('/')
          : (spec.split('/')[0] ?? '');
        const pkg = packages.get(name);
        const file = pkg && resolveExport(pkg, `.${spec.slice(name.length)}`);
        if (!file || (!UNBUILT.has(name) && !existsSync(file))) bad.push(`${where}: ${spec}`);
      }
    assert.deepEqual([...new Set(bad)].sort(), [], 'import paths that do not resolve');
  });
});

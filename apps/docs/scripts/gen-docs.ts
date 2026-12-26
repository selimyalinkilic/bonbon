/**
 * Generates the pages that must never drift from the code, from the Custom Elements Manifest:
 * one page per element, the components index, the test contract, the llms files (public/) and
 * the generated sections of the consumer skill. Run by `pnpm gen` and the build.
 *
 * `--check` writes nothing and fails when the tracked skill file is out of date.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { buildModel, type Cem } from '../../../tools/codegen/src/model.ts';
import { EXTRAS } from '../../../tools/codegen/src/run.ts';
import {
  SKILL_MARKERS,
  emitLlms,
  replaceBetween,
  skillSections,
} from '../../../tools/codegen/src/targets/llms.ts';
import { loadReport, renderReport } from '../../../tools/conformance/src/index.ts';
import { cemPath, loadElements } from './cem.ts';
import {
  renderComponentPage,
  renderIndexPage,
  renderTestContractPage,
  type A11y,
} from './pages.ts';

const here = dirname(fileURLToPath(import.meta.url));
const docsRoot = resolve(here, '..');
const repoRoot = resolve(docsRoot, '..', '..');
const docsDir = join(docsRoot, 'src/content/docs');
const skillFile = join(repoRoot, 'packages/core/skills/bonbon-ui/SKILL.md');

async function loadA11y(dir: string): Promise<A11y | undefined> {
  const file = join(repoRoot, 'packages/core/src/components', dir, `${dir}.a11y.ts`);
  if (!existsSync(file)) return undefined;
  const mod = (await import(pathToFileURL(file).href)) as { a11y?: A11y };
  return mod.a11y;
}

type Formatter = (source: string, path: string) => Promise<string>;

/** Formats with the repository prettier config so generated files never fail format:check. */
async function prettierFormatter(): Promise<Formatter> {
  try {
    const prettier = await import('prettier');
    return async (source, path) =>
      /\.(mdx?|json)$/.test(path)
        ? prettier.format(source, {
            ...((await prettier.resolveConfig(path)) ?? {}),
            filepath: path,
          })
        : source;
  } catch {
    return (source) => Promise.resolve(source);
  }
}

let format: Formatter = (source) => Promise.resolve(source);

async function write(path: string, content: string): Promise<void> {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, await format(content, path));
}

async function main(): Promise<void> {
  const check = process.argv.includes('--check');
  format = await prettierFormatter();
  const cem = cemPath();
  const elements = loadElements(cem);
  const model = buildModel(JSON.parse(readFileSync(cem, 'utf8')) as Cem);

  // These have hand-written pages; their API is for the llms files and the skill.
  const extras = EXTRAS.flatMap((name) =>
    buildModel(
      JSON.parse(
        readFileSync(join(repoRoot, 'packages', name, 'dist/custom-elements.json'), 'utf8'),
      ) as Cem,
    ),
  );
  const everything = [...model, ...extras];

  const sections = skillSections(everything);
  const skill = readFileSync(skillFile, 'utf8');
  const nextSkill = replaceBetween(
    replaceBetween(skill, SKILL_MARKERS.components, sections.components),
    SKILL_MARKERS.states,
    sections.states,
  );
  const formattedSkill = await format(nextSkill, skillFile);
  if (check) {
    if (formattedSkill !== skill)
      throw new Error(
        'The consumer skill generated sections are stale: run pnpm -F @bonbon-ui/docs gen',
      );
    console.log('docs gen: skill is current');
    return;
  }
  if (formattedSkill !== skill) writeFileSync(skillFile, formattedSkill);

  rmSync(join(docsDir, 'components'), { recursive: true, force: true });
  const contracts = new Map<string, A11y | undefined>();
  for (const el of elements) contracts.set(el.tag, await loadA11y(el.dir));
  for (const el of elements)
    await write(
      join(docsDir, 'components', `${el.slug}.mdx`),
      renderComponentPage(el, contracts.get(el.tag)),
    );
  await write(join(docsDir, 'components/index.mdx'), renderIndexPage(elements));
  await write(join(docsDir, 'testing/test-contract.mdx'), renderTestContractPage(elements));

  const rows = elements.map((el) => ({
    tag: el.tag,
    slug: el.slug,
    pattern: contracts.get(el.tag)?.pattern ?? 'Part of its parent component',
    keys: contracts.get(el.tag)?.keys?.map((row) => row.key) ?? [],
  }));
  await write(
    join(docsDir, 'accessibility/conformance.md'),
    renderReport(loadReport(join(repoRoot, 'accessibility')), rows),
  );

  for (const [name, content] of emitLlms(everything))
    await write(join(docsRoot, 'public', name), content);
  const texts = ['core', ...EXTRAS].map(
    (name) =>
      JSON.parse(
        readFileSync(join(repoRoot, 'packages', name, 'dist/strings.json'), 'utf8'),
      ) as object,
  );
  await write(join(docsRoot, 'public/strings.json'), JSON.stringify(Object.assign({}, ...texts)));
  console.log(`docs gen: ${elements.length} component pages, llms files, skill sections`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

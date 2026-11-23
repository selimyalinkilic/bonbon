/**
 * Scaffold a component from tools/scripts/templates/component.
 *
 *   pnpm -F bonbon-ui new:component <name> [--dry-run]
 *
 * <name> is kebab-case without the `bb-` prefix. Existing directories are never overwritten.
 * Unit tests (`__tests__/`) belong to the test work packages and are not generated.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const templateDir = join(root, 'tools/scripts/templates/component');

export const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const pascal = (name: string): string =>
  name
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

export function render(text: string, name: string): string {
  return text
    .replaceAll('{{name}}', name)
    .replaceAll('{{Name}}', pascal(name))
    .replaceAll('{{tag}}', `bb-${name}`);
}

export interface PlannedFile {
  path: string;
  content: string;
}

export function plan(name: string, base = root): PlannedFile[] {
  const dir = join(base, 'packages/core/src/components', name);
  return readdirSync(templateDir)
    .filter((f) => f.endsWith('.tpl'))
    .sort()
    .map((file) => ({
      path: join(dir, render(file.slice(0, -'.tpl'.length).replaceAll('__name__', name), name)),
      content: render(readFileSync(join(templateDir, file), 'utf8'), name),
    }));
}

export function main(argv: string[]): number {
  const dryRun = argv.includes('--dry-run');
  const name = argv.find((a) => !a.startsWith('--'));
  if (!name || !NAME_PATTERN.test(name) || name.startsWith('bb-')) {
    console.error('Usage: new-component <kebab-name without bb-> [--dry-run]');
    return 1;
  }
  const files = plan(name);
  const target = dirname(files[0]!.path);
  if (existsSync(target)) {
    console.error(`Refusing to overwrite existing ${target.replace(`${root}/`, '')}`);
    return 1;
  }
  for (const file of files) {
    const shown = file.path.replace(`${root}/`, '');
    if (dryRun) {
      console.log(`would create ${shown} (${file.content.length} bytes)`);
      continue;
    }
    mkdirSync(dirname(file.path), { recursive: true });
    writeFileSync(file.path, file.content);
    console.log(`created ${shown}`);
  }
  if (!dryRun)
    console.log('Next: pnpm -F bonbon-ui build && pnpm -F bonbon-ui verify:component ' + name);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}

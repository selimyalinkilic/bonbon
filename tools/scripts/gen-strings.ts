/**
 * Writes `dist/strings.json` of a package: the built-in English texts of every tag, to translate
 * and hand to `setStrings()`. Runs in the build, from the folder of the package.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

interface Manifest {
  modules: { path: string; declarations: { name: string; tagName?: string }[] }[];
}
type Module = Record<string, { strings?: { en?: Record<string, string> } }>;

const manifest = JSON.parse(readFileSync('dist/custom-elements.json', 'utf8')) as Manifest;
const out: Record<string, Record<string, string>> = {};
for (const { path, declarations } of manifest.modules)
  for (const { name, tagName } of declarations) {
    if (!tagName) continue;
    const module = (await import(pathToFileURL(resolve(path)).href)) as Module;
    const texts = module[name]?.strings?.en;
    if (texts && Object.keys(texts).length > 0) out[tagName] = texts;
  }
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync('dist/strings.json', `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`strings: ${Object.keys(sorted).length} tags`);

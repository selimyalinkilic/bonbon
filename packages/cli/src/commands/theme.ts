import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { CliError } from '../errors.js';
import type { Io } from '../io.js';
import { loadRegistry } from '../registry.js';
import {
  parseThemeFile,
  renderThemeCss,
  validateChoice,
  validChoices,
  type ThemeChoice,
} from '../theme-css.js';

export const THEME_HELP = `Usage: bonbon theme [--accent <name>] [--motion <name>] [--radius <name>] [--depth <name>]

Writes bonbon.theme.css, the override file for accent, motion, radius and depth.
Values you do not pass keep what an earlier run recorded.

Options:
  --accent <name>   lilac | mint | peach | sky | butter | pink
  --motion <name>   mechanical | soft | calm | reduced
  --radius <name>   square | soft | round
  --depth <name>    flat | low | base | deep
  --file <path>     Override file to write (default: bonbon.theme.css in src/ or the project root)
`;

export function defaultThemeFile(cwd: string): string {
  for (const candidate of ['src/bonbon.theme.css', 'bonbon.theme.css']) {
    if (existsSync(join(cwd, candidate))) return candidate;
  }
  return existsSync(join(cwd, 'src')) ? 'src/bonbon.theme.css' : 'bonbon.theme.css';
}

export function runTheme(args: string[], io: Io): number {
  const { values } = parseArgs({
    args,
    options: {
      accent: { type: 'string' },
      motion: { type: 'string' },
      radius: { type: 'string' },
      depth: { type: 'string' },
      file: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    io.stdout(THEME_HELP);
    return 0;
  }
  const reg = loadRegistry();
  const choice: ThemeChoice = {};
  for (const key of ['accent', 'motion', 'radius', 'depth'] as const) {
    if (values[key] !== undefined) choice[key] = values[key];
  }
  validateChoice(reg, choice);
  if (Object.keys(choice).length === 0) {
    const valid = validChoices(reg);
    throw new CliError(
      `Nothing to change. Pass at least one of --accent (${valid.accent.join(', ')}), --motion (${valid.motion.join(', ')}), --radius (${valid.radius.join(', ')}) or --depth (${valid.depth.join(', ')}).`,
    );
  }

  const rel = values.file ?? defaultThemeFile(io.cwd);
  const file = resolve(io.cwd, rel);
  const existed = existsSync(file);
  const previous = existed ? parseThemeFile(readFileSync(file, 'utf8')) : {};
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, renderThemeCss(reg, { ...previous, ...choice }));

  const shown = relative(io.cwd, file).split('\\').join('/');
  io.stdout(`${existed ? 'Updated' : 'Wrote'} ${shown}\n`);
  for (const [k, v] of Object.entries(choice)) io.stdout(`  ${k}: ${v}\n`);
  if (!existed)
    io.stdout(
      `Import it after the Bonbon themes.css import: import './${rel.replace(/^src\//, '')}';\n`,
    );
  return 0;
}

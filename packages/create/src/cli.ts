import { readFileSync } from 'node:fs';

import { add } from './add.js';
import { accents, create } from './create.js';
import { CreateError, type Io } from './io.js';
import { frameworks, loadRegistry } from './registry.js';

const HELP = `Start a project with bonbonUI, or add a ready block to one.

  npm create @bonbon-ui [folder]          asks what you want and makes the project
  npx @bonbon-ui/create add <block...>    puts blocks into the project you are in
  npx @bonbon-ui/create list              shows all templates and blocks

To make a project without questions (with npm, put -- before the options):
  -f, --framework <name>  ${frameworks.join(', ')}
  -t, --template <name>   blank, landing, ... (see "list")
  -a, --accent <name>     ${accents.join(', ')}
  -y, --yes               the first of everything that is not given
      --no-install        only writes the files

For "add":
  -f, --framework <name>  when it cannot be seen from package.json
      --dir <folder>      where the block goes, else src/blocks
      --force             writes over files that are there
      --no-install        does not install what the block needs
`;

function list(io: Io): number {
  const { templates, blocks } = loadRegistry();
  const wide = Math.max(...Object.keys({ ...templates, ...blocks }).map((slug) => slug.length));
  io.stdout('Templates\n');
  for (const [slug, { what, code }] of Object.entries(templates)) {
    const only = Object.keys(code).length ? '' : ' (html only)';
    io.stdout(`  ${slug.padEnd(wide)}  ${what}${only}\n`);
  }
  io.stdout('\nBlocks\n');
  for (const [slug, { what }] of Object.entries(blocks))
    io.stdout(`  ${slug.padEnd(wide)}  ${what}\n`);
  return 0;
}

/** Runs the tool and returns the exit code. */
export async function run(argv: string[], io: Io): Promise<number> {
  try {
    const [first, ...rest] = argv;
    if (argv.includes('-h') || argv.includes('--help')) {
      io.stdout(HELP);
      return 0;
    }
    if (first === '-v' || first === '--version') {
      const file = new URL('../package.json', import.meta.url);
      io.stdout(`${(JSON.parse(readFileSync(file, 'utf8')) as { version: string }).version}\n`);
      return 0;
    }
    if (first === 'add') return add(rest, io);
    if (first === 'list') return list(io);
    return await create(argv, io);
  } catch (error) {
    const own = error instanceof CreateError;
    const args = (error as { code?: string }).code?.startsWith('ERR_PARSE_ARGS');
    if (!own && !args) throw error;
    io.stderr(`${(error as Error).message}\n${args ? '--help shows the options.\n' : ''}`);
    return 1;
  }
}

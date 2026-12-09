import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { runAdd } from './commands/add.js';
import { runDoctor } from './commands/doctor.js';
import { runInit } from './commands/init.js';
import { runTheme } from './commands/theme.js';
import { CliError } from './errors.js';
import type { Io } from './io.js';

export const version: string = (
  JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
    version: string;
  }
).version;

const HELP = `bonbon ${version}

Usage: bonbon <command> [options]

Commands:
  init      Set up Bonbon in this project (packages, CSS imports, theme-init, bonbon.theme.css)
  add       Print the import line for a component, or copy its source with --eject
  theme     Write the theme override file (accent, motion, radius, depth)
  doctor    Check the setup

Global options:
  --cwd <dir>   Run in another directory
  -v, --version Print the version
  -h, --help    Print help

Run "bonbon <command> --help" for the options of a command.
`;

function split(argv: string[]): { cwd?: string; rest: string[] } {
  const rest: string[] = [];
  let cwd: string | undefined;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] as string;
    if (arg === '--cwd') {
      cwd = argv[i + 1];
      if (cwd === undefined) throw new CliError('--cwd needs a directory.');
      i += 1;
    } else if (arg.startsWith('--cwd=')) {
      cwd = arg.slice('--cwd='.length);
    } else rest.push(arg);
  }
  return cwd === undefined ? { rest } : { cwd, rest };
}

/** Runs the CLI and returns the exit code. Never throws for user errors. */
export function run(argv: string[], base: Io): number {
  try {
    const { cwd, rest } = split(argv);
    const io: Io = cwd === undefined ? base : { ...base, cwd: resolve(base.cwd, cwd) };
    const [command, ...args] = rest;
    switch (command) {
      case undefined:
      case '-h':
      case '--help':
      case 'help':
        io.stdout(HELP);
        return 0;
      case '-v':
      case '--version':
        io.stdout(`${version}\n`);
        return 0;
      case 'init':
        return runInit(args, io);
      case 'add':
        return runAdd(args, io);
      case 'theme':
        return runTheme(args, io);
      case 'doctor':
        return runDoctor(args, io, version);
      default:
        throw new CliError(
          `Unknown command "${command}". Run "bonbon --help" to see the commands.`,
        );
    }
  } catch (error) {
    if (error instanceof CliError) {
      base.stderr(`Error: ${error.message}\n`);
      return error.exitCode;
    }
    if (
      error instanceof TypeError &&
      (error as { code?: string }).code?.startsWith('ERR_PARSE_ARGS')
    ) {
      base.stderr(`Error: ${error.message}\nRun "bonbon --help" for usage.\n`);
      return 1;
    }
    throw error;
  }
}

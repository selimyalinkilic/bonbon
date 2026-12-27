#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

import { terminal } from './ask.js';
import { run } from './cli.js';

const people = process.stdin.isTTY && process.stdout.isTTY;
process.exitCode = await run(process.argv.slice(2), {
  cwd: process.cwd(),
  env: process.env,
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  exec: (command, args, cwd) =>
    spawnSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' })
      .status ?? 1,
  ...(people ? { ask: terminal(process.stdin, process.stdout) } : {}),
});

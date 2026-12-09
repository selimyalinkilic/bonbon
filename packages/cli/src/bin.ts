#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

import { run } from './cli.js';

const code = run(process.argv.slice(2), {
  cwd: process.cwd(),
  env: process.env,
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  exec: (command, args, cwd) =>
    spawnSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' })
      .status ?? 1,
});
process.exitCode = code;

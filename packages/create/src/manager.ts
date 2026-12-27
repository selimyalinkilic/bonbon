import { existsSync } from 'node:fs';
import { join } from 'node:path';

const LOCKS = {
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'package-lock.json': 'npm',
};
const known = ['npm', 'pnpm', 'yarn', 'bun'];

/** The package manager of a project: what it says, its lock file, else the one that started this. */
export function managerOf(
  declared: string | undefined,
  folder: string,
  env: Record<string, string | undefined>,
): string {
  const said = declared?.split('@')[0];
  if (said && known.includes(said)) return said;
  for (const [file, manager] of Object.entries(LOCKS))
    if (existsSync(join(folder, file))) return manager;
  const agent = env['npm_config_user_agent']?.split('/')[0];
  return agent && known.includes(agent) ? agent : 'npm';
}

import { globSync } from 'node:fs';

import { defineConfig } from 'vitest/config';

import { projects } from './vitest.workspace.ts';

// Vitest 5 fails when `projects` matches nothing, which is the case until a package ships its
// own vitest.config.ts. Only declare the projects once at least one exists.
const hasProjects = projects.some((pattern) => globSync(pattern).length > 0);

export default defineConfig({
  test: {
    ...(hasProjects ? { projects } : {}),
    passWithNoTests: true,
  },
});

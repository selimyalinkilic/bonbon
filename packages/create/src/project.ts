/** A new project: every file of it, as text. */
import {
  blockFiles,
  elementImports,
  extension,
  ownPaths,
  packagesOf,
  pascal,
  withCss,
} from './code.js';
import type { Framework, Kit, Registry } from './registry.js';

export interface Plan {
  name: string;
  framework: Framework;
  template: string;
  accent: string;
  /** `npm`, for the commands in the README. */
  manager: string;
}

const FONTS = ['@fontsource/figtree', '@fontsource/gabarito', '@fontsource/jetbrains-mono'];

/** What a framework needs besides what the code imports. */
const NEEDS: Record<Framework, { dependencies: string[]; dev: string[] }> = {
  html: { dependencies: [], dev: ['vite'] },
  react: {
    dependencies: ['react', 'react-dom'],
    dev: ['@types/react', '@types/react-dom', '@vitejs/plugin-react', 'typescript', 'vite'],
  },
  vue: { dependencies: ['vue'], dev: ['@vitejs/plugin-vue', 'typescript', 'vite', 'vue-tsc'] },
  svelte: {
    dependencies: ['svelte'],
    dev: ['@sveltejs/vite-plugin-svelte', 'svelte-check', 'typescript', 'vite'],
  },
  angular: {
    dependencies: [
      '@angular/common',
      '@angular/compiler',
      '@angular/core',
      '@angular/forms',
      '@angular/platform-browser',
      'rxjs',
      'tslib',
    ],
    dev: ['@angular/build', '@angular/cli', '@angular/compiler-cli', 'typescript'],
  },
  solid: {
    dependencies: ['solid-js', '@solidjs/web'],
    dev: ['typescript', 'vite', 'vite-plugin-solid'],
  },
};

const vite = { dev: 'vite', build: 'vite build', preview: 'vite preview' };
const SCRIPTS: Record<Framework, Record<string, string>> = {
  html: vite,
  react: { ...vite, typecheck: 'tsc' },
  vue: { ...vite, typecheck: 'vue-tsc' },
  svelte: { ...vite, typecheck: 'svelte-check --threshold error' },
  angular: { dev: 'ng serve', build: 'ng build' },
  solid: { ...vite, typecheck: 'tsc' },
};

const TOKENS = ['fonts', 'tokens', 'themes', 'undefined'].map(
  (file) => `@bonbon-ui/tokens/${file}.css`,
);

const BASE_CSS = `body {
  margin: 0;
  background: var(--bb-bg);
  color: var(--bb-ink);
  font: var(--bb-text-body);
}
`;

const json = (value: unknown): string => `${JSON.stringify(value, undefined, 2)}\n`;

const escape = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function indexHtml(plan: Plan, themeInit: string, body: string): string {
  const base = plan.framework === 'angular' ? '\n    <base href="/" />' : '';
  return `<!doctype html>
<html lang="en" data-accent="${plan.accent}">
  <head>
    <meta charset="utf-8" />${base}
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escape(plan.name)}</title>
    <!-- The theme a visitor chose, before anything is painted. -->
    <script>${themeInit}</script>
  </head>
  <body>
${body}
  </body>
</html>
`;
}

const strict = {
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  target: 'ES2023',
  lib: ['ES2023', 'DOM', 'DOM.Iterable'],
  module: 'preserve',
  moduleResolution: 'bundler',
  isolatedModules: true,
  types: ['vite/client'],
};

const viteConfig = (name: string, from: string): string =>
  `import ${name} from '${from}';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [${name.replace(/[{} ]/g, '')}()] });
`;

/** The files that only this framework has. `Page` is the template. */
function frame(kind: Kit, slug: string, name: string): Record<string, string> {
  const Page = pascal(slug);
  const css = `${TOKENS.map((file) => `import '${file}';\n`).join('')}import './style.css';\n`;
  const icons = `import 'bonbon-ui/icon/lazy';\n`;
  const head = `${css}\n${icons}`;
  switch (kind) {
    case 'react':
      return {
        'vite.config.ts': viteConfig('react', '@vitejs/plugin-react'),
        'tsconfig.json': json({
          compilerOptions: { ...strict, jsx: 'react-jsx' },
          include: ['src', 'vite.config.ts'],
        }),
        'src/main.tsx': `${head}import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { ${Page} } from './${slug}';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <${Page} />
  </StrictMode>,
);
`,
      };
    case 'vue':
      return {
        'vite.config.ts': viteConfig('vue', '@vitejs/plugin-vue'),
        'tsconfig.json': json({ compilerOptions: strict, include: ['src', 'vite.config.ts'] }),
        'src/main.ts': `${head}import { createApp } from 'vue';

import ${Page} from './${slug}.vue';

createApp(${Page}).mount('#app');
`,
      };
    case 'svelte':
      return {
        'vite.config.ts': viteConfig('{ svelte }', '@sveltejs/vite-plugin-svelte'),
        'tsconfig.json': json({
          compilerOptions: { ...strict, types: ['svelte', 'vite/client'] },
          include: ['src', 'vite.config.ts'],
        }),
        'src/main.ts': `${head}import { mount } from 'svelte';

import ${Page} from './${slug}.svelte';

mount(${Page}, { target: document.getElementById('app')! });
`,
      };
    case 'solid':
      return {
        'vite.config.ts': viteConfig('solid', 'vite-plugin-solid'),
        'tsconfig.json': json({
          compilerOptions: { ...strict, jsx: 'preserve', jsxImportSource: '@solidjs/web' },
          include: ['src', 'vite.config.ts'],
        }),
        'src/main.tsx': `${head}import { render } from '@solidjs/web';

import { ${Page} } from './${slug}';

render(() => <${Page} />, document.getElementById('app')!);
`,
      };
    case 'angular':
      return {
        'angular.json': json({
          $schema: './node_modules/@angular/cli/lib/config/schema.json',
          version: 1,
          cli: { analytics: false },
          projects: {
            [name]: {
              projectType: 'application',
              root: '',
              sourceRoot: 'src',
              architect: {
                build: {
                  builder: '@angular/build:application',
                  options: {
                    browser: 'src/main.ts',
                    index: 'src/index.html',
                    outputPath: { base: 'dist', browser: '' },
                    tsConfig: 'tsconfig.json',
                    assets: [{ glob: '**/*', input: 'public' }],
                    styles: ['src/style.css'],
                  },
                  configurations: {
                    production: { outputHashing: 'all' },
                    development: { optimization: false, sourceMap: true },
                  },
                  defaultConfiguration: 'production',
                },
                serve: {
                  builder: '@angular/build:dev-server',
                  options: { buildTarget: `${name}:build:development` },
                },
              },
            },
          },
        }),
        'tsconfig.json': json({
          compilerOptions: {
            strict: true,
            skipLibCheck: true,
            isolatedModules: true,
            experimentalDecorators: true,
            target: 'ES2022',
            lib: ['ES2023', 'DOM', 'DOM.Iterable'],
            module: 'preserve',
            moduleResolution: 'bundler',
          },
          angularCompilerOptions: { strictTemplates: true },
          include: ['src/**/*.ts'],
        }),
        'src/main.ts': `import { bootstrapApplication } from '@angular/platform-browser';
${icons}
import { ${Page} } from './${slug}';

bootstrapApplication(${Page}).catch((error: unknown) => console.error(error));
`,
      };
  }
}

function readme(plan: Plan, title: string, files: Record<string, string>): string {
  const run = (script: string): string =>
    plan.manager === 'npm' ? `npm run ${script}` : `${plan.manager} ${script}`;
  const page =
    plan.framework === 'html'
      ? '`index.html`, `src/page.css` and `src/main.js`'
      : `\`src/${plan.template}.${extension[plan.framework]}\``;
  const blocks = Object.keys(files).some((file) => file.startsWith('src/blocks/'));
  return `# ${plan.name}

Made with [bonbonUI](https://bonbon.sylab.dev), template "${title}".

\`\`\`sh
${plan.manager} install
${run('dev')}
\`\`\`

\`${run('build')}\` puts the finished site into \`dist\`.

- The page is ${page}.${blocks ? ' Its parts are in `src/blocks`.' : ''}
- The accent is \`data-accent\` on \`<html>\`; colors, corners and more: [theme builder](https://bonbon.sylab.dev/themes/).
- The names and pictures (\`public/demo\`) are samples: put yours in their place.

Add a ready block, such as the price table:

\`\`\`sh
npx @bonbon-ui/create add pricing
\`\`\`
`;
}

/** Every file of the project by its path. */
export function projectFiles(registry: Registry, plan: Plan): Record<string, string> {
  const { framework: kind, template: slug } = plan;
  const template = registry.templates[slug]!;
  const files: Record<string, string> = {};

  if (kind === 'html') {
    const body = template.html.trim().replace(/^(?=.)/gm, '    ');
    const script = '    <script type="module" src="/src/main.js"></script>';
    files['index.html'] = indexHtml(plan, registry.themeInit, `${body}\n${script}`);
    files['src/page.css'] = template.css;
    const imports = [
      ...TOKENS.map((file) => `import '${file}';\n`),
      `import './style.css';\nimport './page.css';\n\n`,
      elementImports(template),
      template.js ? `\nimport './page.js';\n` : '',
    ];
    files['src/main.js'] = imports.join('');
    if (template.js) files['src/page.js'] = `${ownPaths(template.js).trim()}\n`;
  } else {
    Object.assign(files, frame(kind, slug, plan.name));
    const angular = kind === 'angular';
    const entry = kind === 'react' || kind === 'solid' ? 'tsx' : 'ts';
    files[angular ? 'src/index.html' : 'index.html'] = indexHtml(
      plan,
      registry.themeInit,
      angular
        ? `    <app-${slug}></app-${slug}>`
        : `    <div id="app"></div>\n    <script type="module" src="/src/main.${entry}"></script>`,
    );
    files[`src/${slug}.${extension[kind]}`] = withCss(kind, slug, template.code[kind]!);
    files[`src/${slug}.css`] = template.ownCss;
    for (const part of template.parts)
      for (const [file, text] of Object.entries(blockFiles(kind, part, registry.blocks[part]!)))
        files[`src/blocks/${file}`] = text;
  }
  files['src/style.css'] =
    (kind === 'angular' ? `${TOKENS.map((file) => `@import '${file}';\n`).join('')}\n` : '') +
    BASE_CSS;
  for (const image of template.images) files[`public/demo/${image}`] = registry.images[image]!;

  const needs = NEEDS[kind];
  const code = Object.entries(files)
    .filter(([file]) => file.startsWith('src/'))
    .map(([, text]) => text)
    .join('\n');
  const dependencies = new Set([
    'bonbon-ui',
    '@bonbon-ui/tokens',
    ...FONTS,
    ...needs.dependencies,
    ...packagesOf(code),
  ]);
  const ranges = (names: Iterable<string>): Record<string, string> =>
    Object.fromEntries(
      [...names].sort().map((name) => {
        const range = registry.versions[name];
        if (!range) throw new Error(`No version is known for "${name}".`);
        return [name, range];
      }),
    );
  files['package.json'] = json({
    name: plan.name,
    version: '0.0.0',
    private: true,
    type: 'module',
    scripts: SCRIPTS[kind],
    dependencies: ranges(dependencies),
    devDependencies: ranges(needs.dev),
  });
  files['.gitignore'] =
    `node_modules/\ndist/\n${kind === 'angular' ? '.angular/\n' : ''}.env\n.env.*\n.DS_Store\n`;
  files['README.md'] = readme(plan, template.title, files);
  return files;
}

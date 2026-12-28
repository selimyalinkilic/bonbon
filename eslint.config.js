import js from '@eslint/js';
import globals from 'globals';
import lit from 'eslint-plugin-lit';
import wc from 'eslint-plugin-wc';
import tseslint from 'typescript-eslint';

// Node strips the types of this .ts module natively (Node >= 22.18).
import { plugin as bonbonBase } from './tools/eslint-rules/index.ts';
import { standardsConfigs, withStandardRules } from './tools/standards/eslint-config.ts';

const bonbon = withStandardRules(bonbonBase);

const componentFiles = ['packages/*/src/**/*.ts', 'apps/*/src/**/*.ts'];

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '_site/**',
      '**/storybook-static/**',
      '**/coverage/**',
      '**/.turbo/**',
      '**/test-results/**',
      '**/playwright-report/**',
      // Next.js build output and its generated type reference (examples/next).
      '**/.next/**',
      // Nuxt build output and generated types (examples/nuxt).
      '**/.nuxt/**',
      '**/.output/**',
      // Astro generated types (apps/docs).
      '**/.astro/**',
      // SvelteKit generated files and the adapter-node output (examples/sveltekit).
      '**/.svelte-kit/**',
      'examples/sveltekit/build/**',
      '**/next-env.d.ts',
      'design/**',
      'docs/**',
      'tools/scripts/templates/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // No decorators anywhere.
      'no-restricted-syntax': [
        'error',
        { selector: 'Decorator', message: 'Decorators are not used in Bonbon.' },
      ],
    },
  },
  {
    // Code to copy into an Angular project.
    files: ['apps/docs/src/{blocks,templates}/angular/*.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    // The blocks and the email preview of the docs run in the browser.
    files: ['apps/docs/src/{blocks,email,templates}/**/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // Component and app sources: browser code, Lit/WC rules, Bonbon rules.
    files: componentFiles,
    languageOptions: { globals: { ...globals.browser } },
    plugins: { bonbon },
    rules: {
      'bonbon/no-literal-duration': 'error',
      // No default exports (icon modules are exempt below).
      'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true, named: true } }],
    },
  },
  {
    files: componentFiles,
    ...lit.configs['flat/recommended'],
  },
  {
    files: componentFiles,
    ...wc.configs['flat/recommended'],
  },
  ...standardsConfigs(bonbon, componentFiles),
  {
    files: ['packages/icons/src/**/*.ts'],
    rules: { 'no-restricted-exports': 'off' },
  },
  {
    // Test files may use any global and are not component code.
    files: ['**/*.test.ts', '**/__tests__/**', 'tests/**', '**/*.stories.ts'],
    rules: { 'bonbon/no-literal-duration': 'off' },
  },
  {
    // Storybook CSF requires a default export for the story meta.
    files: ['**/*.stories.ts'],
    rules: { 'no-restricted-exports': 'off', 'lit-a11y/no-invalid-change-handler': 'off' },
  },
);

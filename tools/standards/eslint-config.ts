/**
 * ESLint standards configuration (PLAN addendum 18.3): lit-a11y (all rules `error`), unsafe
 * sinks, vendor prefixes, and the keyboard-only rule for standards specs.
 *
 * The rules live in the `bonbon` plugin namespace next to `bonbon/no-literal-duration`. A flat
 * config may register one object per plugin name, so both the root config and this module build
 * the merged plugin with `withStandardRules(basePlugin)` (memoized: same object every time).
 */
import litA11y from 'eslint-plugin-lit-a11y';
import type { ESLint, Linter, Rule } from 'eslint';
import tseslint from 'typescript-eslint';

import { rules as standardRules } from '../eslint-rules/standards/index.ts';

type Plugin = { meta?: ESLint.Plugin['meta']; rules: Record<string, Rule.RuleModule> };

const merged = new WeakMap<object, Plugin>();

/** `base` plus the standards rules; the same input always returns the same object. */
export function withStandardRules(base: Plugin): Plugin {
  let plugin = merged.get(base);
  if (!plugin) {
    plugin = { ...base, rules: { ...base.rules, ...standardRules } };
    merged.set(base, plugin);
  }
  return plugin;
}

export const COMPONENT_FILES = ['packages/*/src/**/*.ts', 'apps/*/src/**/*.ts'];
export const NON_PRODUCTION = ['**/*.test.ts', '**/__tests__/**', '**/*.stories.ts', 'tests/**'];

/** Every lit-a11y recommended rule, forced to `error`. */
export const litA11yRules: Record<string, 'error'> = Object.fromEntries(
  Object.keys(litA11y.configs.recommended.rules).map((name) => [name, 'error' as const]),
);

/** Standards blocks to append to a flat config. `plugin` is the merged `bonbon` plugin. */
export function standardsConfigs(
  plugin: Plugin,
  files: string[] = COMPONENT_FILES,
): Linter.Config[] {
  return [
    {
      name: 'bonbon/standards',
      files,
      plugins: { bonbon: plugin as ESLint.Plugin, 'lit-a11y': litA11y as unknown as ESLint.Plugin },
      rules: {
        ...litA11yRules,
        'bonbon/no-vendor-prefix': 'error',
        'bonbon/no-unsafe-sinks': 'error',
      },
    },
    {
      name: 'bonbon/standards-non-production',
      files: NON_PRODUCTION,
      rules: { 'bonbon/no-unsafe-sinks': 'off' },
    },
    {
      // Keyboard-only: standards specs must not use the pointer.
      name: 'bonbon/standards-keyboard-only',
      files: ['tests/standards/**/*.ts', 'tools/standards/gates/**/*.ts'],
      rules: {
        'no-restricted-syntax': [
          'error',
          { selector: 'Decorator', message: 'Decorators are not used in Bonbon.' },
          {
            selector: "MemberExpression[property.name='mouse']",
            message: 'Standards specs are keyboard-only: page.mouse is banned.',
          },
          {
            selector: "CallExpression[callee.property.name='click']",
            message: 'Standards specs are keyboard-only: .click() is banned.',
          },
        ],
      },
    },
  ];
}

/** Standalone config used by the standards runner and the self-tests. */
export function standaloneConfig(base: Plugin, files: string[]): Linter.Config[] {
  return [
    {
      files,
      languageOptions: {
        parser: tseslint.parser as Linter.Parser,
        ecmaVersion: 2023,
        sourceType: 'module',
      },
      // The root lint owns the TypeScript rules, so their disable comments look unused here.
      linterOptions: { reportUnusedDisableDirectives: 'off' },
      // Registered without rules so `eslint-disable` comments naming its rules resolve.
      plugins: { '@typescript-eslint': tseslint.plugin as unknown as ESLint.Plugin },
    },
    ...standardsConfigs(withStandardRules(base), files),
  ];
}

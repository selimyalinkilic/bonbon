import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { RuleTester } from 'eslint';

import { findLiteralDurations, plugin } from './index.ts';

describe('findLiteralDurations', () => {
  it('flags literal times', () => {
    assert.deepEqual(
      findLiteralDurations('transition: transform 300ms ease; animation-delay: .5s'),
      ['300ms', '.5s'],
    );
  });

  it('allows the allow-list, tokens and zero', () => {
    assert.deepEqual(
      findLiteralDurations(
        'transition: color 200ms, opacity 120ms, x 0s, y 0ms, z var(--bb-dur) var(--bb-ease); --bb-dur-2s: 1;',
      ),
      [],
    );
  });

  it('ignores comments and unrelated tokens', () => {
    assert.deepEqual(
      findLiteralDurations('/* 300ms */ width: 10ms-foo; content: "a1s"; grid-row: 2s3'),
      [],
    );
  });
});

// RuleTester throws on failure; wrap it so node:test reports the result.
describe('bonbon/no-literal-duration (RuleTester)', () => {
  it('passes valid and invalid cases', () => {
    const tester = new RuleTester({
      languageOptions: { ecmaVersion: 2022, sourceType: 'module' },
    });
    tester.run('no-literal-duration', plugin.rules['no-literal-duration'], {
      valid: [
        'const styles = css`a { transition: transform var(--bb-dur) var(--bb-ease); }`;',
        'const styles = css`a { transition: color 200ms; }`;',
        'const x = html`<a style="transition: 300ms"></a>`;',
        'const y = `transition: 300ms`;',
      ],
      invalid: [
        {
          code: 'const styles = css`a { transition: transform 300ms ease; }`;',
          errors: [{ messageId: 'literal' }],
        },
        {
          code: 'const styles = css`a { animation: x 1s, y 2s; }`;',
          errors: [{ messageId: 'literal' }, { messageId: 'literal' }],
        },
      ],
    });
  });
});

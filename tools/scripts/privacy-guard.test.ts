import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';

import { ALLOW_MARKER, compilePrivatePatterns, parsePatterns, scanText } from './privacy-guard.ts';

// Synthetic private identifier, assembled at runtime so no fixed string sits in the repository.
const FAKE = ['QQ', 'SYNTH', 'ORG'].join('-');

// Samples are assembled at runtime so this file never contains a real-looking match itself.
const slash = '/';
const samples = {
  homePath: `see ${slash}ho${'me'}${slash}someone${slash}project`,
  macPath: `${slash}Us${'ers'}${slash}someone${slash}x`,
  host: `fetch http${':'}//nas.ho${'me'}:8080/x`,
  ip: `server ${['192', '168', '1', '20'].join('.')}`,
  mail: `contact ${'someone'}@${'corp-mail'}.test`,
  npmToken: `token ${'npm'}_${'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8'}`,
  assignment: `API_${'KEY'}="${'k3Jd9sLq0Zx7VbN2mWp8RtY5'}"`,
};

function findings(line: string, patterns: RegExp[] = []) {
  return scanText('x.ts', line, patterns).findings;
}

describe('privacy guard built-in rules', () => {
  for (const [name, line] of Object.entries(samples)) {
    it(`flags ${name}`, () => {
      assert.equal(findings(line).length, 1, name);
    });
  }

  it('allows neutral content', () => {
    for (const ok of [
      'mail someone@example.com or deniz@example.org',
      'Co-Authored-By: Jane Doe <noreply@mail.test>',
      'import x from "@bonbon-ui/tokens"; // vitest@5.1.1',
      'version 1.2.3.4 and 10.1 and this.local',
      'url https://github.com/OWNER/REPO',
    ]) {
      assert.deepEqual(findings(ok), [], ok);
    }
  });

  it('skips lines with the allow marker and counts them', () => {
    const r = scanText('x.md', `${samples.homePath} <!-- ${ALLOW_MARKER} -->`, []);
    assert.equal(r.findings.length, 0);
    assert.equal(r.allowed, 1);
  });
});

describe('privacy guard private patterns', () => {
  it('parses patterns, ignoring comments and blank lines', () => {
    assert.deepEqual(parsePatterns(`# c\n\n${FAKE}\n  foo  \n`), [FAKE, 'foo']);
  });

  it('reports only the pattern number', () => {
    const pats = compilePrivatePatterns(['unrelated', FAKE]);
    const f = findings(`we work with ${FAKE.toLowerCase()} here`, pats);
    assert.equal(f.length, 1);
    assert.equal(f[0]?.what, 'private pattern #2');
  });

  it('rejects an invalid regex without echoing it', () => {
    assert.throws(
      () => compilePrivatePatterns(['ok', '(unclosed-secret']),
      (err: Error) => {
        assert.match(err.message, /#2/);
        assert.doesNotMatch(err.message, /unclosed-secret/);
        return true;
      },
    );
  });
});

describe('privacy guard command line', () => {
  const script = resolve(import.meta.dirname, 'privacy-guard.ts');
  const run = (cwd: string, env: Record<string, string>) =>
    spawnSync(process.execPath, [script], {
      cwd,
      env: { ...process.env, ...env },
      encoding: 'utf8',
    });

  it('fails on a planted string from BONBON_GUARD_PATTERNS and never prints it', () => {
    const dir = mkdtempSync(join(tmpdir(), 'guard-'));
    const git = (...a: string[]) => execFileSync('git', a, { cwd: dir, stdio: 'ignore' });
    git('init', '-q');
    writeFileSync(join(dir, 'a.txt'), `hello ${FAKE} world\n`);
    git('add', 'a.txt');

    const bad = run(dir, { BONBON_GUARD_PATTERNS: FAKE });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /a\.txt:1\s+private pattern #1/);
    assert.doesNotMatch(bad.stdout + bad.stderr, new RegExp(FAKE));

    const clean = run(dir, { BONBON_GUARD_PATTERNS: 'ZZ-OTHER' });
    assert.equal(clean.status, 0);
  });
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { bonbon, fakeVite, write } from './helpers.js';

const css = "import '@bonbonui/tokens/tokens.css';\nimport '@bonbonui/tokens/themes.css';\n";

const { version } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { version: string };

describe('bonbon doctor', () => {
  it('warns when the packages have another version than the CLI', () => {
    const p = fakeVite({ deps: { bonbonui: '9.9.9', '@bonbonui/tokens': '9.9.9' } });
    try {
      bonbon(p.dir, 'init', '--skip-install');
      const r = bonbon(p.dir, 'doctor');
      assert.equal(r.code, 0, r.out + r.err);
      assert.match(r.out, /WARN {2}Package versions: .*Run the CLI of the same version/);
    } finally {
      p.cleanup();
    }
  });

  it('passes after init in a project with aligned packages', () => {
    const p = fakeVite({ deps: { bonbonui: version, '@bonbonui/tokens': version } });
    try {
      bonbon(p.dir, 'init', '--skip-install');
      const r = bonbon(p.dir, 'doctor');
      assert.equal(r.code, 0, r.out + r.err);
      assert.match(r.out, /PASS {2}Tokens CSS/);
      assert.match(r.out, /PASS {2}Package versions: aligned/);
    } finally {
      p.cleanup();
    }
  });

  it('fails when the tokens CSS is not imported', () => {
    const p = fakeVite({ deps: { bonbonui: '0.3.0' } });
    try {
      const r = bonbon(p.dir, 'doctor');
      assert.equal(r.code, 1);
      assert.match(r.out, /FAIL {2}Tokens CSS: No import of @bonbonui\/tokens\/tokens\.css/);
    } finally {
      p.cleanup();
    }
  });

  it('fails when package versions differ', () => {
    const p = fakeVite({ deps: { bonbonui: '^0.3.0', '@bonbonui/tokens': '0.2.0' } });
    try {
      write(p.dir, 'src/main.ts', css);
      const r = bonbon(p.dir, 'doctor');
      assert.equal(r.code, 1);
      assert.match(
        r.out,
        /FAIL {2}Package versions: .*bonbonui@0\.3\.0, @bonbonui\/tokens@0\.2\.0/,
      );
    } finally {
      p.cleanup();
    }
  });

  it('prefers the installed version over the declared range', () => {
    const p = fakeVite({ deps: { bonbonui: '^0.3.0', '@bonbonui/tokens': '^0.3.0' } });
    try {
      write(p.dir, 'src/main.ts', css);
      write(p.dir, 'node_modules/bonbonui/package.json', '{"version":"0.3.1"}');
      write(p.dir, 'node_modules/@bonbonui/tokens/package.json', '{"version":"0.3.0"}');
      const r = bonbon(p.dir, 'doctor');
      assert.equal(r.code, 1);
      assert.match(r.out, /bonbonui@0\.3\.1/);
    } finally {
      p.cleanup();
    }
  });

  describe('SSR projects', () => {
    const deps = { bonbonui: '0.3.0', '@bonbonui/tokens': '0.3.0', next: '^16.0.0' };

    it('fails when components load before hydration support', () => {
      const p = fakeVite({ deps });
      try {
        write(
          p.dir,
          'src/main.ts',
          `${css}import 'bonbonui/switch';\nimport 'bonbonui/ssr/hydrate-support';\n`,
        );
        const r = bonbon(p.dir, 'doctor');
        assert.equal(r.code, 1);
        assert.match(
          r.out,
          /FAIL {2}Hydration support: src\/main\.ts imports 'bonbonui\/switch' before/,
        );
      } finally {
        p.cleanup();
      }
    });

    it('fails when hydration support is never imported', () => {
      const p = fakeVite({ deps });
      try {
        write(p.dir, 'src/main.ts', `${css}import 'bonbonui';\n`);
        const r = bonbon(p.dir, 'doctor');
        assert.equal(r.code, 1);
        assert.match(r.out, /never imports hydration support/);
      } finally {
        p.cleanup();
      }
    });

    it('passes when hydration support comes first', () => {
      const p = fakeVite({ deps });
      try {
        write(
          p.dir,
          'src/main.ts',
          `import 'bonbonui/ssr/hydrate-support';\n${css}import 'bonbonui/switch';\n`,
        );
        const r = bonbon(p.dir, 'doctor');
        assert.equal(r.code, 0, r.out);
        assert.match(r.out, /PASS {2}Hydration support: imported before the components/);
      } finally {
        p.cleanup();
      }
    });

    it('does not ask a plain Vite app for hydration support', () => {
      const p = fakeVite({ deps: { bonbonui: '0.3.0' } });
      try {
        write(p.dir, 'src/main.ts', `${css}import 'bonbonui';\n`);
        assert.match(bonbon(p.dir, 'doctor').out, /PASS {2}Hydration support: not an SSR project/);
      } finally {
        p.cleanup();
      }
    });
  });
});

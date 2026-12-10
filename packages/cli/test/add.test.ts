import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

import { bonbon, cliRoot, fakeVite, linkNodeModules, typecheck, write } from './helpers.js';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** Imports the ejected index in Node with a fake custom element registry; returns the tags defined. */
function registeredTags(dir: string, indexFile: string): string[] {
  linkNodeModules(dir);
  const script = `
    const defined = [];
    globalThis.customElements = { get: () => undefined, define: (name) => { defined.push(name); } };
    await import(${JSON.stringify(`./${indexFile}`)});
    console.log(JSON.stringify(defined));
  `;
  write(dir, 'probe.mts', script);
  const out = execFileSync(process.execPath, ['--import', 'tsx', 'probe.mts'], {
    cwd: dir,
    encoding: 'utf8',
  });
  return JSON.parse(out.trim().split('\n').pop() as string) as string[];
}

describe('bonbon add', () => {
  it('prints the import line without --eject and writes nothing', () => {
    const p = fakeVite();
    try {
      const r = bonbon(p.dir, 'add', 'switch', 'button');
      assert.equal(r.code, 0, r.err);
      assert.equal(r.out, "import 'bonbon-ui/switch';\nimport 'bonbon-ui/button';\n");
      assert.equal(existsSync(join(p.dir, 'src/bonbon')), false);
    } finally {
      p.cleanup();
    }
  });

  it('rejects an unknown component with a suggestion', () => {
    const p = fakeVite();
    try {
      const r = bonbon(p.dir, 'add', 'swich');
      assert.equal(r.code, 1);
      assert.match(r.err, /Unknown component "swich"\. .*Available: .*switch/);
      assert.match(bonbon(p.dir, 'add', 'swit').err, /Did you mean "switch"\?/);
      assert.match(bonbon(p.dir, 'add').err, /Missing component name/);
    } finally {
      p.cleanup();
    }
  });

  it('--prefix needs --eject and a valid name', () => {
    const p = fakeVite();
    try {
      assert.match(
        bonbon(p.dir, 'add', 'switch', '--prefix', 'my').err,
        /only applies together with --eject/,
      );
      assert.match(
        bonbon(p.dir, 'add', 'switch', '--eject', '--prefix', 'My_X').err,
        /Invalid --prefix/,
      );
    } finally {
      p.cleanup();
    }
  });

  describe('--eject switch', () => {
    it('copies class, styles, strings and the shared base classes with local imports', () => {
      const p = fakeVite();
      try {
        const r = bonbon(p.dir, 'add', 'switch', '--eject');
        assert.equal(r.code, 0, r.err);
        const root = join(p.dir, 'src/bonbon');
        const files = walk(root).map((f) => relative(root, f).split('\\').join('/'));
        for (const f of [
          'switch/class.ts',
          'switch/switch.styles.ts',
          'switch/switch.strings.ts',
          'switch/index.ts',
        ]) {
          assert.ok(files.includes(f), `${f} is copied (${files.join(', ')})`);
        }
        assert.ok(files.includes('_shared/internal/base.ts'));
        assert.ok(files.includes('_shared/internal/form-mixin.ts'));
        assert.ok(
          files.every(
            (f) => !f.includes('stories') && !f.includes('__tests__') && !f.endsWith('.mdx'),
          ),
        );

        const cls = readFileSync(join(root, 'switch/class.ts'), 'utf8');
        assert.match(cls, /from '\.\.\/_shared\/internal\/base\.js'/);
        assert.match(cls, /from '\.\/switch\.styles\.js'/);
        assert.doesNotMatch(cls, /from '\.\.\/\.\.\//);
        assert.match(r.out, /import '\.\/bonbon\/switch\/index\.js';/);
        assert.match(r.out, /Registered tags: bb-switch/);
      } finally {
        p.cleanup();
      }
    });

    it('registers the same tag and compiles as TypeScript', () => {
      const p = fakeVite();
      try {
        bonbon(p.dir, 'add', 'switch', '--eject');
        const index = readFileSync(join(p.dir, 'src/bonbon/switch/index.ts'), 'utf8');
        assert.match(index, /define\('bb-switch', BbSwitch\)/);
        assert.equal(typecheck(p.dir), '', 'tsc --noEmit is clean');
        assert.deepEqual(registeredTags(p.dir, 'src/bonbon/switch/index.ts'), ['bb-switch']);
      } finally {
        p.cleanup();
      }
    });

    it('registers a custom tag with --prefix and still compiles', () => {
      const p = fakeVite();
      try {
        const r = bonbon(p.dir, 'add', 'switch', '--eject', '--prefix', 'my');
        assert.equal(r.code, 0, r.err);
        const root = join(p.dir, 'src/bonbon');
        const index = readFileSync(join(root, 'switch/index.ts'), 'utf8');
        assert.match(index, /define\('my-switch', BbSwitch\)/);
        assert.match(index, /'my-switch': BbSwitch/);
        assert.doesNotMatch(index, /bb-switch/);
        // CSS custom properties keep their names.
        assert.match(
          readFileSync(join(root, 'switch/switch.styles.ts'), 'utf8'),
          /--bb-switch-width/,
        );
        assert.equal(typecheck(p.dir), '');
        assert.deepEqual(registeredTags(p.dir, 'src/bonbon/switch/index.ts'), ['my-switch']);
      } finally {
        p.cleanup();
      }
    });

    it('copies the base classes once and refuses to overwrite a component without --force', () => {
      const p = fakeVite();
      try {
        bonbon(p.dir, 'add', 'switch', '--eject');
        const base = join(p.dir, 'src/bonbon/_shared/internal/base.ts');
        writeFileSync(base, `${readFileSync(base, 'utf8')}// local edit\n`);

        const second = bonbon(p.dir, 'add', 'checkbox', '--eject');
        assert.equal(second.code, 0, second.err);
        assert.match(readFileSync(base, 'utf8'), /\/\/ local edit/, 'shared file is kept');
        assert.ok(existsSync(join(p.dir, 'src/bonbon/checkbox/class.ts')));
        assert.doesNotMatch(second.out, /wrote src\/bonbon\/_shared\/internal\/base\.ts/);

        const again = bonbon(p.dir, 'add', 'switch', '--eject');
        assert.equal(again.code, 1);
        assert.match(
          again.err,
          /already exist \(use --force to overwrite\)[\s\S]*switch\/class\.ts/,
        );
        assert.equal(bonbon(p.dir, 'add', 'switch', '--eject', '--force').code, 0);
        assert.equal(typecheck(p.dir), '');
      } finally {
        p.cleanup();
      }
    });

    it('also ejects component dependencies (button brings loading-dots)', () => {
      const p = fakeVite();
      try {
        const r = bonbon(p.dir, 'add', 'button', '--eject', '--prefix', 'my');
        assert.equal(r.code, 0, r.err);
        assert.ok(existsSync(join(p.dir, 'src/bonbon/loading-dots/class.ts')));
        const cls = readFileSync(join(p.dir, 'src/bonbon/button/class.ts'), 'utf8');
        assert.match(cls, /import '\.\.\/loading-dots\/index\.js'/);
        assert.match(cls, /<my-loading-dots/);
        assert.equal(typecheck(p.dir), '');
        assert.deepEqual(registeredTags(p.dir, 'src/bonbon/button/index.ts').sort(), [
          'my-button',
          'my-loading-dots',
        ]);
      } finally {
        p.cleanup();
      }
    });

    it('ejects every component into a project that compiles', () => {
      const p = fakeVite();
      try {
        const reg = JSON.parse(readFileSync(join(cliRoot, 'dist/registry.json'), 'utf8')) as {
          components: Record<string, unknown>;
        };
        const names = Object.keys(reg.components).filter((n) => n !== 'icon');
        const r = bonbon(p.dir, 'add', ...names, '--eject');
        assert.equal(r.code, 0, r.err);
        const out = typecheck(p.dir);
        assert.equal(out, '', out);
      } finally {
        p.cleanup();
      }
    });
  });
});

import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, type TestContext } from 'node:test';

import { packagesOf, withCss } from '../src/code.js';
import { bonbon, filesIn, folder, read } from './helpers.js';

function project(t: TestContext, dependencies: Record<string, string>, ...folders: string[]) {
  const cwd = folder(t);
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({ name: 'app', dependencies }));
  for (const one of folders) mkdirSync(join(cwd, one), { recursive: true });
  return cwd;
}

describe('add', () => {
  it('puts a block with its stylesheet into a React project and installs what is missing', async (t) => {
    const cwd = project(t, { react: '^19.0.0', 'bonbon-ui': '^0.1.0' }, 'src');
    const { code, out, exec } = await bonbon(cwd, ['add', 'pricing']);
    assert.equal(code, 0);
    assert.match(read(cwd, 'src/blocks/pricing.tsx'), /^import '\.\/pricing\.css';$/m);
    assert.match(read(cwd, 'src/blocks/pricing.css'), /\.pricing/);
    assert.deepEqual(exec, ['npm install @bonbon-ui/tokens @bonbon-ui/react']);
    assert.match(out, /import \{ Pricing \} from '\.\/blocks\/pricing';/);
  });

  it('knows the frameworks and where they keep their components', async (t) => {
    for (const [dependencies, folders, file] of [
      [{ vue: '3' }, ['src'], 'src/blocks/hero.vue'],
      [{ vue: '3', nuxt: '4' }, ['app'], 'app/components/blocks/hero.vue'],
      [{ svelte: '5', '@sveltejs/kit': '3' }, ['src'], 'src/lib/blocks/hero.svelte'],
      [{ '@angular/core': '22' }, ['src/app'], 'src/app/blocks/hero.ts'],
      [{ 'solid-js': '2' }, ['src'], 'src/blocks/hero.tsx'],
      [{}, [], 'blocks/hero.js'],
    ] as const) {
      const cwd = project(t, dependencies, ...folders);
      const { code } = await bonbon(cwd, ['add', 'hero', '--no-install']);
      assert.equal(code, 0);
      assert.ok(filesIn(cwd).includes(file), `${file} in ${filesIn(cwd).join(' ')}`);
    }
  });

  it('brings the pictures of the block, and the packages it uses', async (t) => {
    const cwd = project(t, { svelte: '5', '@sveltejs/kit': '3' }, 'src');
    const { out } = await bonbon(cwd, ['add', 'profile', 'team', '--no-install']);
    assert.ok(filesIn(cwd).includes('static/demo/person-1.svg'));
    assert.match(out, /Still to do: npm install .*@bonbon-ui\/cropper/);
  });

  it('marks what Next.js has to run in the browser', async (t) => {
    const cwd = project(t, { next: '15', react: '19' });
    await bonbon(cwd, ['add', 'pricing', '--no-install']);
    assert.match(read(cwd, 'blocks/pricing.tsx'), /^'use client';\n/);
  });

  it('writes over nothing unless told to', async (t) => {
    const cwd = project(t, { react: '19' }, 'src/blocks');
    writeFileSync(join(cwd, 'src/blocks/hero.css'), 'mine');
    const { code, err } = await bonbon(cwd, ['add', 'pricing', 'hero']);
    assert.equal(code, 1);
    assert.match(err, /hero\.css is there already; nothing was written/);
    assert.deepEqual(filesIn(cwd), ['package.json', 'src/blocks/hero.css']);
    assert.equal((await bonbon(cwd, ['add', 'hero', '--force', '--no-install'])).code, 0);
    assert.notEqual(read(cwd, 'src/blocks/hero.css'), 'mine');
  });

  it('helps when it cannot', async (t) => {
    const cwd = project(t, {});
    assert.match((await bonbon(cwd, ['add', 'price'])).err, /Did you mean pricing\?/);
    assert.match((await bonbon(cwd, ['add', 'constructor'])).err, /no block "constructor"/);
    assert.match((await bonbon(cwd, ['add'])).err, /Which block\?/);
    assert.match((await bonbon(folder(t), ['add', 'hero'])).err, /no package\.json here/);
  });
});

it('withCss puts the stylesheet after the other imports', () => {
  assert.equal(
    withCss('react', 'a', "import {\n  x,\n} from 'y';\nimport 'z';\n\nexport const a = x;\n"),
    "import {\n  x,\n} from 'y';\nimport 'z';\nimport './a.css';\n\nexport const a = x;\n",
  );
  assert.equal(
    withCss('svelte', 'a', '<p>Hi</p>\n'),
    `<script lang="ts">\n  import './a.css';\n</script>\n\n<p>Hi</p>\n`,
  );
});

it('packagesOf finds the packages, also behind a wrapper', () => {
  assert.deepEqual(
    packagesOf(
      `import { a } from '@bonbon-ui/react/charts';\nimport 'bonbon-ui/card';\nimport './x.css';\n@import '@bonbon-ui/tokens/tokens.css';`,
    ),
    ['@bonbon-ui/charts', '@bonbon-ui/react', '@bonbon-ui/tokens', 'bonbon-ui'],
  );
});

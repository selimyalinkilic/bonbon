import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { bonbon, fakeVite, write } from './helpers.js';

describe('bonbon init', () => {
  it('writes the CSS imports, theme-init snippet and bonbon.theme.css into a fresh Vite app', () => {
    const p = fakeVite({ deps: { vue: '^3.5.0' } });
    try {
      const r = bonbon(p.dir, 'init', '--skip-install');
      assert.equal(r.code, 0, r.err);
      assert.deepEqual(r.exec, [], 'no package manager call with --skip-install');
      assert.match(r.out, /npm install bonbon-ui @bonbon-ui\/tokens @bonbon-ui\/vue/);

      const entry = readFileSync(join(p.dir, 'src/main.ts'), 'utf8');
      for (const line of [
        "import '@bonbon-ui/tokens/tokens.css';",
        "import '@bonbon-ui/tokens/themes.css';",
        "import '@bonbon-ui/tokens/undefined.css';",
        "import './bonbon.theme.css';",
      ]) {
        assert.ok(entry.includes(line), `entry has ${line}`);
      }
      assert.ok(
        entry.indexOf('tokens.css') < entry.indexOf('themes.css') &&
          entry.indexOf('themes.css') < entry.indexOf('bonbon.theme.css'),
        'theme overrides load after the themes',
      );
      assert.ok(entry.includes("document.querySelector('#app')"), 'original code is kept');

      const html = readFileSync(join(p.dir, 'index.html'), 'utf8');
      assert.match(html, /<head>\s*<script>try\{var t=localStorage\.getItem\('bb-theme'\)/);

      const theme = readFileSync(join(p.dir, 'src/bonbon.theme.css'), 'utf8');
      assert.match(theme, /:root \{/);
      assert.match(theme, /--bb-accent/);
      assert.match(theme, /--bb-radius-scale/);
    } finally {
      p.cleanup();
    }
  });

  it('is idempotent', () => {
    const p = fakeVite();
    try {
      bonbon(p.dir, 'init', '--skip-install');
      const first = readFileSync(join(p.dir, 'src/main.ts'), 'utf8');
      const html = readFileSync(join(p.dir, 'index.html'), 'utf8');
      const again = bonbon(p.dir, 'init', '--skip-install');
      assert.equal(again.code, 0);
      assert.equal(readFileSync(join(p.dir, 'src/main.ts'), 'utf8'), first);
      assert.equal(readFileSync(join(p.dir, 'index.html'), 'utf8'), html);
      assert.match(again.out, /Kept existing src\/bonbon\.theme\.css/);
    } finally {
      p.cleanup();
    }
  });

  it('runs the detected package manager unless --skip-install', () => {
    const p = fakeVite({ packageManager: 'pnpm@12.0.0', deps: { react: '^19.0.0' } });
    try {
      const r = bonbon(p.dir, 'init');
      assert.equal(r.code, 0, r.err);
      assert.deepEqual(r.exec, [
        ['pnpm', ['add', 'bonbon-ui', '@bonbon-ui/tokens', '@bonbon-ui/react']],
      ]);
    } finally {
      p.cleanup();
    }
  });

  it('puts hydration support first in an SSR project', () => {
    const p = fakeVite({ deps: { react: '^19.0.0', next: '^16.0.0' } });
    try {
      write(
        p.dir,
        'app/layout.tsx',
        "import type { ReactNode } from 'react';\nexport default function L() {}\n",
      );
      write(p.dir, 'index.html', '');
      // Remove the Vite entry so the Next layout is picked.
      write(p.dir, 'src/main.ts', '');
      const r = bonbon(p.dir, 'init', '--skip-install');
      assert.equal(r.code, 0, r.err);
      const entry = readFileSync(join(p.dir, 'src/main.ts'), 'utf8');
      assert.ok(entry.startsWith("import 'bonbon-ui/ssr/hydrate-support';"), entry);
    } finally {
      p.cleanup();
    }
  });

  it('fails clearly outside a project', () => {
    const p = fakeVite();
    try {
      const r = bonbon(join(p.dir, 'src'), 'init', '--skip-install');
      assert.equal(r.code, 1);
      assert.match(r.err, /No package\.json found/);
      assert.equal(existsSync(join(p.dir, 'src/bonbon.theme.css')), false);
    } finally {
      p.cleanup();
    }
  });
});

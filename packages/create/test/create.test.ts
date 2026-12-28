import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { listLines, move } from '../src/ask.js';
import { accents, packageName } from '../src/create.js';
import { CreateError, type Ask } from '../src/io.js';
import { frameworks, loadRegistry } from '../src/registry.js';
import { bonbon, filesIn, folder, read } from './helpers.js';

/** Answers in turn, and keeps what was asked. */
const person = (...answers: string[]) => {
  const asked: { question: string; values: string[] }[] = [];
  const next = (question: string, values: string[]): Promise<string> => {
    asked.push({ question, values });
    return Promise.resolve(answers.shift()!);
  };
  const ask: Ask = {
    text: (question) => next(question, []),
    choose: (question, choices) =>
      next(
        question,
        choices.map(({ value }) => value),
      ),
  };
  return { ask, asked };
};

describe('create', () => {
  it('asks for name, framework, template, accent and the install', async (t) => {
    const cwd = folder(t);
    const { ask, asked } = person('Bean & Cup', 'vue', 'landing', 'mint', 'yes');
    const { code, out, exec } = await bonbon(cwd, [], { ask });
    assert.equal(code, 0);
    assert.deepEqual(
      asked.map(({ question }) => question),
      [
        'Name of the project',
        'Framework',
        'Template',
        'Accent color',
        'Install the packages with npm?',
      ],
    );
    // Only what is there for the framework.
    assert.ok(asked[2]!.values.includes('landing'));
    for (const slug of asked[2]!.values) assert.ok(loadRegistry().templates[slug]!.code.vue, slug);
    assert.deepEqual(exec, ['npm install']);
    assert.match(out, /cd "Bean & Cup"\n {2}npm run dev/);
    const project = join(cwd, 'Bean & Cup');
    assert.equal(JSON.parse(read(project, 'package.json')).name, 'bean-cup');
    assert.match(
      read(project, 'index.html'),
      /data-accent="mint"[^]*<title>Bean &amp; Cup|bean-cup/,
    );
  });

  it('asks nothing when everything is said, or nobody is there', async (t) => {
    const cwd = folder(t);
    const { ask, asked } = person();
    const args = ['shop', '-f', 'html', '-t', 'store', '-a', 'sky', '--no-install'];
    const { code, exec, out } = await bonbon(cwd, args, {
      ask,
      env: { npm_config_user_agent: 'pnpm/12.0.0 node' },
    });
    assert.deepEqual([code, asked, exec], [0, [], []]);
    assert.match(out, /pnpm install\n {2}pnpm dev/);
    const bare = await bonbon(cwd, []);
    assert.equal(bare.code, 0);
    assert.ok(filesIn(join(cwd, 'my-app')).includes('src/main.js'));
  });

  it('offers only the frameworks a given template is there for', async (t) => {
    const { ask, asked } = person('html', 'lilac', 'no');
    const { code } = await bonbon(folder(t), ['shop', '-t', 'store'], { ask });
    assert.equal(code, 0);
    const { code: made } = loadRegistry().templates['store']!;
    assert.deepEqual(asked[0]!.values, ['html', ...Object.keys(made)]);
  });

  it('has a sample picture for every one that is shown', async (t) => {
    const cwd = folder(t);
    await bonbon(cwd, ['shop', '-f', 'html', '-t', 'store', '--no-install']);
    const files = filesIn(join(cwd, 'shop'));
    const code = ['index.html', 'src/page.js'].map((file) => read(cwd, 'shop', file)).join('');
    for (const [, name] of code.matchAll(/\/demo\/([\w-]+\.svg)/g))
      assert.ok(files.includes(`public/demo/${name}`), name);
    // Not those of the other templates.
    assert.ok(!files.includes('public/demo/work-cat.svg'));
  });

  it('leaves a folder alone that has something in it', async (t) => {
    const cwd = folder(t);
    mkdirSync(join(cwd, 'mine'));
    writeFileSync(join(cwd, 'mine/notes.txt'), 'dear diary');
    const { ask, asked } = person();
    const { code, err } = await bonbon(cwd, ['mine'], { ask });
    assert.equal(code, 1);
    assert.match(err, /mine is not empty/);
    assert.deepEqual([asked, filesIn(cwd)], [[], ['mine/notes.txt']]);
  });

  it('takes the folder it is in when that is empty', async (t) => {
    const cwd = folder(t);
    mkdirSync(join(cwd, '.git'));
    const { code, out } = await bonbon(cwd, ['.', '-f', 'react', '--no-install']);
    assert.equal(code, 0);
    assert.doesNotMatch(out, /cd /);
  });

  it('has every template for every framework', () => {
    const { templates } = loadRegistry();
    for (const [slug, { code }] of Object.entries(templates))
      assert.deepEqual(
        frameworks.filter((kind) => kind !== 'html' && !code[kind]),
        [],
        slug,
      );
  });

  it('says what an option can be, and writes nothing', async (t) => {
    const cwd = folder(t);
    for (const [args, message] of [
      [['-f', 'ember'], /can be: html, react/],
      [['-a', 'black'], /can be: lilac/],
      [['-t', 'shop'], /can be: blank, landing/],
      [['--colour'], /--help shows the options/],
      [['one', 'two'], /One folder at a time/],
    ] as const) {
      const { code, err } = await bonbon(cwd, [...args]);
      assert.equal(code, 1);
      assert.match(err, message);
    }
    assert.deepEqual(filesIn(cwd), []);
  });

  it('writes nothing when the person stops', async (t) => {
    const cwd = folder(t);
    const ask: Ask = {
      text: async () => 'app',
      choose: async () => {
        throw new CreateError('Stopped. Nothing was written.');
      },
    };
    const { code, err } = await bonbon(cwd, [], { ask });
    assert.deepEqual([code, err, filesIn(cwd)], [1, 'Stopped. Nothing was written.\n', []]);
  });

  it('says so when the packages could not be installed', async (t) => {
    const { code, err, out } = await bonbon(folder(t), ['app', '-y'], { exit: 1 });
    assert.equal(code, 1);
    assert.match(err, /could not be installed/);
    assert.match(out, /npm install\n/);
  });

  it('makes names npm takes', () => {
    assert.deepEqual(['My Shop!', '../x', 'Çay', '--'].map(packageName), [
      'my-shop',
      'x',
      'ay',
      'my-app',
    ]);
  });

  it('does not name a project like a package it needs', async (t) => {
    const cwd = folder(t);
    await bonbon(cwd, ['react', '-f', 'react', '--no-install']);
    assert.equal(JSON.parse(read(cwd, 'react/package.json')).name, 'react-app');
  });
});

describe('the list to choose from', () => {
  const choices = ['Blank', 'Landing page', 'Store', 'Admin'].map((label) => ({
    value: label,
    label,
    hint: 'A page with many words about what is on it.',
  }));
  it('goes round with the arrows and to a letter', () => {
    assert.equal(move(choices, 0, { name: 'up' }), 3);
    assert.equal(move(choices, 3, { name: 'down' }), 0);
    assert.equal(move(choices, 0, { name: 's' }), 2);
    assert.equal(move(choices, 1, { name: 'x' }), 1);
    assert.equal(move(choices, 1, { name: 'end' }), 3);
  });
  it('never wraps a line', () => {
    for (const width of [20, 40, 80])
      for (const line of listLines(choices, 1, width))
        // eslint-disable-next-line no-control-regex
        assert.ok(line.replace(/\u001B\[\d+m/g, '').length <= width, `${width}: ${line}`);
  });
});

it('has the same accents as the tokens', () => {
  const css = read(import.meta.dirname, '../node_modules/@bonbon-ui/tokens/dist/themes.css');
  const known = [...css.matchAll(/^ *\[data-accent="(\w+)"\] \{/gm)].map(([, name]) => name);
  assert.deepEqual([...accents].sort(), [...new Set(known)].sort());
});

it('lists every template and block', async (t) => {
  const { out } = await bonbon(folder(t), ['list']);
  const { templates, blocks } = loadRegistry();
  for (const slug of Object.keys({ ...templates, ...blocks }))
    assert.match(out, new RegExp(`^ {2}${slug} `, 'm'));
  for (const one of Object.values(blocks))
    assert.deepEqual(Object.keys(one.code).sort(), frameworks.filter((x) => x !== 'html').sort());
});

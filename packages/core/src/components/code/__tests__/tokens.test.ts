import { describe, expect, it } from 'vitest';

import { dedent, linesOf, parseLines, tokenize, type Kind } from '../tokens.js';

const of = (code: string, language: string, kind: Kind) =>
  tokenize(code, language)
    .filter((token) => token[0] === kind)
    .map((token) => token[1]);

const SAMPLES: [string, string][] = [
  ['js', "const a = `x ${b}`; // it's\n/* two\nlines */ call(1_000, 0xff, 'a\\'b') // end"],
  ['ts', 'interface A { type: string; if: 1 }\nexport const x = y.default as A;'],
  ['css', '@media (width > 10px) {\n  a:hover { --x: #fff; margin: -1.5rem auto !important; }\n}'],
  ['json', '{ "a": [1, -2.5e3, true, null], "b\\"c": "d" }'],
  ['sh', 'npm install --save "a b" # why\ncd $HOME && ls -la ./a#b'],
  [
    'html',
    '<!-- <b> -->\n<a href="x>y" hidden>1 < 2</a>\n<script>if (a<b) go("</b>");</script>\n<style>a{color: red}</style>',
  ],
  ['', '<b>const</b>'],
  ['klingon', 'const a = 1'],
];

describe('tokenize', () => {
  it.each(SAMPLES)('loses nothing in %s', (language, code) => {
    // Every beginning as well: that is what somebody sees while typing.
    for (let end = 0; end <= code.length; end++) {
      const part = code.slice(0, end);
      expect(
        tokenize(part, language)
          .map((token) => token[1])
          .join(''),
      ).toBe(part);
    }
  });
  it('knows JavaScript and TypeScript', () => {
    const [, js] = SAMPLES[0]!;
    expect(of(js, 'js', 'comment')).toEqual(["// it's", '/* two\nlines */', '// end']);
    expect(of(js, 'js', 'string')).toEqual(['`x ${b}`', "'a\\'b'"]);
    expect(of(js, 'js', 'number')).toEqual(['1_000', '0xff']);
    expect(of(js, 'js', 'name')).toEqual(['call']);
    // A word after a dot or before a colon is a name of its own.
    expect(of(SAMPLES[1]![1], 'ts', 'keyword')).toEqual(['interface', 'export', 'const', 'as']);
  });
  it('knows CSS, JSON and the shell', () => {
    const [, css] = SAMPLES[2]!;
    expect(of(css, 'css', 'keyword')).toEqual(['@media', '!important']);
    expect(of(css, 'css', 'number')).toEqual(['10px', '#fff', '-1.5rem']);
    expect(of(css, 'css', 'name')).toEqual(['--x', 'margin']);
    const [, json] = SAMPLES[3]!;
    expect(of(json, 'json', 'name')).toEqual(['"a"', '"b\\"c"']);
    expect(of(json, 'json', 'number')).toEqual(['1', '-2.5e3']);
    const [, sh] = SAMPLES[4]!;
    expect(of(sh, 'bash', 'keyword')).toEqual(['npm', 'cd', 'ls']);
    expect(of(sh, 'sh', 'name')).toEqual(['--save', '-la']);
    expect(of(sh, 'sh', 'comment')).toEqual(['# why']);
  });
  it('knows HTML with the scripts and styles in it', () => {
    const [, page] = SAMPLES[5]!;
    expect(of(page, 'vue', 'comment')).toEqual(['<!-- <b> -->']);
    expect(of(page, 'html', 'string')).toEqual(['"x>y"', '"</b>"']);
    expect(of(page, 'html', 'name')).toEqual(['href', 'hidden', 'go', 'color']);
    expect(of(page, 'html', 'keyword')).toContain('if');
  });
  it('is quick with what is hard for patterns', () => {
    const start = performance.now();
    for (const [language] of SAMPLES)
      for (const text of ['"', '<a ', '/*', '\\', ' ', 'a', '-', '`', '<!--', '&& ', "<a '"])
        tokenize(text.repeat(90_000 / text.length), language);
    expect(performance.now() - start).toBeLessThan(6000);
  });
});

it('linesOf cuts pieces at the end of a line', () => {
  expect(
    linesOf([
      ['comment', '/*\n\n*/'],
      ['', ' a'],
    ]),
  ).toEqual([
    [['comment', '/*']],
    [],
    [
      ['comment', '*/'],
      ['', ' a'],
    ],
  ]);
});

it('parseLines reads numbers and ranges', () => {
  expect([...parseLines('2, 4-6,x')]).toEqual([2, 4, 5, 6]);
  expect(parseLines('1-999999999').size).toBeLessThan(20_000);
});

it('dedent leaves out what comes from the page', () => {
  expect(dedent('\n\n    a\n      b\n\n    c\n  ')).toBe('a\n  b\n\nc');
  expect(dedent('')).toBe('');
});

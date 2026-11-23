import { describe, it } from 'node:test';

import { RuleTester } from 'eslint';

import { findVendorSpecific, rules } from './index.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { ecmaVersion: 2023, sourceType: 'module' } });

tester.run('no-vendor-prefix', rules['no-vendor-prefix']!, {
  valid: [
    'const s = css`a { appearance: none; user-select: none; --bb-webkit: 1; }`;',
    'const s = css`/* -webkit-appearance in a comment */ a { color: red; }`;',
    'const s = other`-webkit-box`;',
  ],
  invalid: [
    { code: 'const s = css`a { -webkit-appearance: none; }`;', errors: 1 },
    { code: 'const s = css`a::-webkit-scrollbar { width: 0; }`;', errors: 1 },
    { code: 'const s = css`a { display: -webkit-box; zoom: 2; }`;', errors: 2 },
  ],
});

tester.run('no-unsafe-sinks', rules['no-unsafe-sinks']!, {
  valid: [
    'el.textContent = "x";',
    'setTimeout(() => {}, 10);',
    'const ua = navigator.language;',
    'el.insertAdjacentElement("beforeend", n);',
  ],
  invalid: [
    { code: 'eval("1")', errors: 1 },
    { code: 'new Function("return 1")', errors: 1 },
    { code: 'setTimeout("go()", 5)', errors: 1 },
    { code: 'window.setInterval(`go()`, 5)', errors: 1 },
    { code: 'el.innerHTML = x;', errors: 1 },
    { code: 'el.outerHTML = x;', errors: 1 },
    { code: 'el.insertAdjacentHTML("beforeend", x);', errors: 1 },
    { code: 'document.write("x");', errors: 1 },
    { code: 'if (navigator.userAgent.includes("x")) {}', errors: 1 },
  ],
});

describe('findVendorSpecific', () => {
  it('finds prefixes and zoom', () => {
    const found = findVendorSpecific('a { -moz-x: 1; zoom: 2 } b::-webkit-y {}');
    if (found.length !== 3) throw new Error(JSON.stringify(found));
  });
});

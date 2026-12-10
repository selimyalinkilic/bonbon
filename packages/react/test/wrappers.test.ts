import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Button, Switch, Dialog } from '../src/index.js';
import { attributeValue, hostProps } from '../src/runtime.js';

test('attributes: booleans are present or absent, never "false"', () => {
  assert.equal(attributeValue('boolean', true), '');
  assert.equal(attributeValue('boolean', false), undefined);
  assert.equal(attributeValue('string', 'ghost'), 'ghost');
  assert.equal(attributeValue('number', 3), '3');
  assert.equal(attributeValue('other', {}), undefined);
});

test('Button renders bb-button with attributes, class and passthrough props', () => {
  const html = renderToStaticMarkup(
    createElement(
      Button,
      {
        variant: 'ghost',
        loading: true,
        className: 'x',
        'data-testid': 'go',
        onClick: () => undefined,
      },
      'Gönder',
    ),
  );
  assert.match(html, /^<bb-button /);
  assert.match(html, /variant="ghost"/);
  assert.match(html, / loading=""/);
  assert.match(html, /class="x"/);
  assert.match(html, /data-testid="go"/);
  assert.match(html, />Gönder<\/bb-button>$/);
});

test('Switch: a false boolean prop leaves no attribute', () => {
  const html = renderToStaticMarkup(createElement(Switch, { checked: false, name: 'n' }));
  assert.doesNotMatch(html, /checked/);
  assert.match(html, /name="n"/);
});

test('Dialog keeps event handler props off the DOM', () => {
  const html = renderToStaticMarkup(
    createElement(Dialog, { open: true, onClose: () => undefined }),
  );
  assert.match(html, / open=""/);
  assert.doesNotMatch(html, /onClose|onclose/);
});

test('hostProps: the server leaves function props out, the client keeps them', () => {
  const props = { 'data-testid': 'go', onClick: () => undefined, title: 'x' };
  assert.deepEqual(hostProps(props, true), { 'data-testid': 'go', title: 'x' });
  assert.equal(hostProps(props, false), props);
});

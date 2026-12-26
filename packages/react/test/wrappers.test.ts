import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Editor, RichText } from '../src/editor/index.js';
import { Button, Switch, Dialog } from '../src/index.js';
import { assignChangedProps, attributeValue, hostProps } from '../src/runtime.js';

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
      'Send',
    ),
  );
  assert.match(html, /^<bb-button /);
  assert.match(html, /variant="ghost"/);
  assert.match(html, / loading=""/);
  assert.match(html, /class="x"/);
  assert.match(html, /data-testid="go"/);
  assert.match(html, />Send<\/bb-button>$/);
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

test('props are assigned when they change, not again on every commit', () => {
  const props = [{ name: 'value', attr: 'value', kind: 'string' }] as const;
  const element: Record<string, unknown> = {};

  assignChangedProps(element, props, { value: 'profile' }, {});
  assert.equal(element['value'], 'profile', 'the first commit assigns the initial value');

  // The user picks another tab; the parent re-renders with the same `value="profile"` prop.
  element['value'] = 'notifications';
  assignChangedProps(element, props, { value: 'profile' }, { value: 'profile' });
  assert.equal(element['value'], 'notifications', 'an unchanged prop must not undo the user');

  // A real change of the prop wins.
  assignChangedProps(element, props, { value: 'billing' }, { value: 'profile' });
  assert.equal(element['value'], 'billing');

  // An undefined prop leaves the element alone.
  assignChangedProps(element, props, {}, { value: 'billing' });
  assert.equal(element['value'], 'billing');
});

test('the editor and the viewer come from the subpath', () => {
  const html = renderToStaticMarkup(
    createElement(Editor, { images: true, value: '{}', upload: () => Promise.resolve('/a.png') }),
  );
  assert.match(html, /^<bb-editor /);
  assert.match(html, / images=""/);
  assert.doesNotMatch(html, /upload/);
  assert.match(renderToStaticMarkup(createElement(RichText, { value: '{}' })), /^<bb-rich-text /);
});

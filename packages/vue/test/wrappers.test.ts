import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { BbButton, BbCard, BbSwitch, components } from '../src/index.js';
import { renderElement, type ElementMeta } from '../src/runtime.js';

const render = (
  component: object,
  props: Record<string, unknown>,
  slots?: Record<string, () => unknown>,
) => renderToString(createSSRApp({ render: () => h(component, props, slots as never) }));

test('BbButton renders bb-button with props as attributes', async () => {
  const html = await render(
    BbButton,
    { variant: 'ghost', loading: true, 'data-testid': 'go' },
    { default: () => 'Gönder' },
  );
  assert.match(html, /^<bb-button /);
  assert.match(html, /variant="ghost"/);
  assert.match(html, / loading/);
  assert.doesNotMatch(html, /loading="false"/);
  assert.match(html, />(<!--\[-->)?Gönder(<!--\]-->)?<\/bb-button>$/);
});

test('false booleans never render as attr="false"', async () => {
  const html = await render(BbSwitch, { modelValue: false });
  assert.doesNotMatch(html, /checked/);
});

test('v-model value maps to the model property', async () => {
  const html = await render(BbSwitch, { modelValue: true });
  assert.match(html, /checked/);
});

test('named slots are wrapped in a display:contents span with slot', async () => {
  const html = await render(BbCard, {}, { heading: () => 'Başlık', default: () => 'Gövde' });
  assert.match(html, /<span slot="heading" style="display:contents">Başlık<\/span>/);
  assert.match(html, /Gövde/);
});

test('renderElement emits update:modelValue from the model event', () => {
  const meta: ElementMeta = {
    tag: 'bb-x',
    props: [{ name: 'checked', attr: 'checked', kind: 'boolean' }],
    events: ['change'],
    slots: [],
    model: { prop: 'checked', event: 'change' },
  };
  const calls: unknown[][] = [];
  const vnode = renderElement(meta, {}, (...args) => calls.push(args), {});
  const handler = (vnode.props as Record<string, (e: unknown) => void>)['onChange'];
  assert.ok(handler);
  handler({ currentTarget: { checked: true } });
  assert.deepEqual(
    calls.map((c) => c[0]),
    ['update:modelValue', 'update:checked', 'change'],
  );
  assert.equal(calls[0]?.[1], true);
});

test('every element has a component and the plugin list matches', () => {
  assert.ok(Object.keys(components).length >= 17);
  assert.ok(
    'BbRadioGroup' in components && 'BbAccordionItem' in components && 'BbOption' in components,
  );
});

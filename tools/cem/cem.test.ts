import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NAME_PATTERN, pascal, plan, render } from '../scripts/new-component.ts';
import { styleViolations } from '../scripts/verify-component.ts';
import { parseBonbonTags, restoreOwnApi } from './bonbon-tags-plugin.mjs';
import { readFileSync } from 'node:fs';

import { isNoState, STATE_DICTIONARY } from './state-dictionary.ts';
import { bonbonRules } from './validate.ts';

const tag = (name: string, comment: string) => ({
  tagName: { getText: () => name },
  comment,
});

test('parseBonbonTags reads model, state, testid-part, motion, since and tag', () => {
  const parsed = parseBonbonTags([
    tag('tag', 'bb-switch'),
    tag('model', 'checked change // two-way'),
    tag('state', 'on | off'),
    tag('testid-part', 'track thumb label'),
    tag('motion', 'press, slide(thumb), draw(icon)'),
    tag('since', '0.1.0'),
  ]);
  assert.equal(parsed.tagName, 'bb-switch');
  assert.deepEqual(parsed.bonbon, {
    model: { property: 'checked', event: 'change' },
    states: ['on', 'off'],
    testidParts: ['track', 'thumb', 'label'],
    motion: ['press', 'slide(thumb)', 'draw(icon)'],
    since: '0.1.0',
  });
});

test('restoreOwnApi keeps the event types of a subclass and drops the CSS knobs of its parent', () => {
  const inheritedFrom = { name: 'BbDialog' };
  const drawer = {
    events: [
      { name: 'bb-request-close', type: { text: 'parent' }, inheritedFrom },
      { name: 'bb-open', type: { text: 'Event' }, inheritedFrom },
    ],
    cssProperties: [
      { name: '--bb-drawer-size' },
      { name: '--bb-dialog-width', inheritedFrom },
      { name: '--bb-dur', inheritedFrom },
    ],
  };
  restoreOwnApi(drawer, new Map([['bb-request-close', { text: 'own' }]]));
  assert.deepEqual(
    drawer.events.map((event) => event.type.text),
    ['own', 'Event'],
  );
  assert.deepEqual(
    drawer.cssProperties.map((prop) => prop.name),
    ['--bb-drawer-size', '--bb-dur'],
  );
});

const decl = (extra: object) => ({
  modules: [
    {
      declarations: [
        {
          kind: 'class',
          name: 'BbX',
          tagName: 'bb-x',
          description: 'x',
          cssParts: [{ name: 'base', description: 'b' }],
          bonbon: { states: ['on'], testidParts: ['base'] },
          ...extra,
        },
      ],
    },
  ],
});

test('bonbonRules accepts a complete entry', () => {
  assert.deepEqual(bonbonRules(decl({})), []);
});

test('bonbonRules rejects missing state, untyped events and undocumented test id parts', () => {
  const errors = bonbonRules(
    decl({
      bonbon: { testidParts: ['ghost'] },
      events: [{ name: 'bb-go' }],
      description: '',
    }),
  );
  const joined = errors.join('\n');
  assert.match(joined, /missing description/);
  assert.match(joined, /missing @state/);
  assert.match(joined, /event "bb-go" has no type/);
  assert.match(joined, /"ghost" is not a documented @csspart/);
});

test('bonbonRules rejects a state that is not in the data-state dictionary', () => {
  const errors = bonbonRules(
    decl({ bonbon: { states: ['on', 'wobbling'], testidParts: ['base'] } }),
  );
  assert.equal(errors.length, 1);
  assert.match(errors[0] ?? '', /@state "wobbling" is not in the data-state dictionary/);
  assert.deepEqual(
    bonbonRules(
      decl({ bonbon: { states: ['none (the selection is a value)'], testidParts: ['base'] } }),
    ),
    [],
  );
});

test('the Testing page of the docs lists every word of the dictionary', () => {
  const page = readFileSync(
    new URL('../../apps/docs/src/content/docs/testing.md', import.meta.url),
    'utf8',
  );
  for (const word of Object.keys(STATE_DICTIONARY))
    assert.ok(page.includes(`\`${word}\``), `testing.md does not list data-state "${word}"`);
  assert.ok(isNoState('none (x)') && !isNoState('nonexistent'));
});

test('new-component naming and rendering', () => {
  assert.ok(NAME_PATTERN.test('radio-group'));
  assert.ok(!NAME_PATTERN.test('Radio'));
  assert.equal(pascal('radio-group'), 'RadioGroup');
  assert.equal(render('{{tag}} {{Name}} {{name}}', 'tab-panel'), 'bb-tab-panel TabPanel tab-panel');
  const files = plan('demo').map((f) => f.path.split('/').pop());
  assert.ok(
    files.includes('demo.styles.ts') &&
      files.includes('bb-demo.stories.ts') &&
      files.includes('class.ts'),
  );
});

test('styleViolations flags hex colors and literal durations', () => {
  assert.deepEqual(styleViolations('a{color:var(--bb-ink);transition:x var(--bb-dur)}'), []);
  assert.deepEqual(styleViolations('a{color:#fff;transition:x .3s}'), [
    'hex color',
    'literal duration',
  ]);
});

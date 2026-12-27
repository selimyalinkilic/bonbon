import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  checkAnswers,
  dependsOn,
  freeName,
  parseForm,
  visibleFields,
  type Field,
} from '../src/schema.js';

const names = (fields: readonly Field[]) => fields.map((field) => field.name);
const form = parseForm({
  title: 'Order',
  fields: [
    { name: 'who', type: 'text', label: 'Name', required: true },
    { name: 'mail', type: 'email', label: 'Email' },
    { name: 'how', type: 'radio', label: 'How', options: ['Pick up', 'Deliver'], required: true },
    {
      name: 'street',
      type: 'text',
      label: 'Street',
      required: true,
      showIf: { field: 'how', is: 'Deliver' },
    },
    { name: 'gift', type: 'checkbox', label: 'A gift' },
    {
      name: 'wrap',
      type: 'checks',
      label: 'Wrap',
      options: ['Paper', 'Bow'],
      showIf: { field: 'gift', is: 'yes' },
    },
    { name: 'card', type: 'textarea', label: 'Card', showIf: { field: 'wrap', is: 'Bow' } },
    { name: 'count', type: 'number', label: 'Count', min: 1, max: 9 },
    { name: 'day', type: 'date', label: 'Day' },
  ],
});

describe('parseForm', () => {
  it('gives the same form again, from text as well', () => {
    assert.deepEqual(parseForm(JSON.stringify(form)), form);
  });
  it('never throws and leaves out what does not belong there', () => {
    for (const wrong of [
      undefined,
      null,
      'x',
      '{',
      7,
      [],
      { fields: 'x' },
      { fields: [null, 1, {}] },
    ])
      assert.deepEqual(parseForm(wrong), { fields: [] });
    assert.deepEqual(
      parseForm({
        fields: [
          { name: '__proto__', type: 'text' },
          { name: 'a"b', type: 'text' },
          { name: 'ok', type: 'text', label: 5, options: ['x'], min: 1, onclick: 'x' },
          { name: 'ok', type: 'email', label: 'twice' },
          { name: 'b', type: 'script', label: 'x' },
        ],
      }).fields,
      [{ name: 'ok', type: 'text', label: '' }],
    );
  });
  it('drops conditions that can never come true', () => {
    const field = (name: string, on: string, is = 'x') => ({
      name,
      type: 'radio',
      label: name,
      options: ['x', 'y'],
      showIf: { field: on, is },
    });
    const rules = (...fields: object[]) =>
      parseForm({ fields })
        .fields.map((one) => one.showIf?.field ?? '-')
        .join(' ');
    assert.equal(rules(field('a', 'a')), '-');
    assert.equal(rules(field('a', 'gone')), '-');
    assert.equal(rules(field('b', 'a'), field('a', 'zz'), field('c', 'a', 'no')), 'a - -');
    // Of a circle one link is enough to go.
    assert.equal(rules(field('a', 'b'), field('b', 'c'), field('c', 'a')), '- c a');
  });
  it('is quick with a very long form', () => {
    const fields = Array.from({ length: 5000 }, (_, i) => ({ name: `f${i}`, type: 'text' }));
    assert.equal(parseForm({ fields }).fields.length, 200);
  });
});

describe('visibleFields', () => {
  it('follows the answers, over several fields', () => {
    const shown = (answers: object) => names(visibleFields(form, answers as never)).join(' ');
    assert.equal(shown({}), 'who mail how gift count day');
    assert.match(shown({ how: 'Deliver' }), /street/);
    assert.match(shown({ gift: true, wrap: ['Bow'] }), /wrap card/);
    // The answer is still there, but its field is not.
    assert.doesNotMatch(shown({ gift: false, wrap: ['Bow'] }), /wrap|card/);
  });
  it('knows who depends on whom', () => {
    assert.equal(dependsOn(form.fields, 'card', 'gift'), true);
    assert.equal(dependsOn(form.fields, 'gift', 'card'), false);
  });
});

describe('checkAnswers', () => {
  const good = { who: 'Ada', how: 'Pick up', count: 2, day: '2026-02-28', gift: false };
  it('takes good answers and leaves out what was not asked or not shown', () => {
    assert.deepEqual(checkAnswers(form, { ...good, street: 'Hidden', admin: true }), {
      answers: good,
      problems: {},
    });
  });
  it('says what is wrong', () => {
    const wrong = (given: object) => checkAnswers(form, { ...good, ...given }).problems;
    assert.deepEqual(wrong({ who: '  ' }), { who: 'required' });
    assert.deepEqual(wrong({ how: 'Deliver' }), { street: 'required' });
    assert.deepEqual(wrong({ how: 'Steal' }), { how: 'option' });
    assert.deepEqual(wrong({ mail: 'nope' }), { mail: 'email' });
    assert.deepEqual(wrong({ count: 0 }), { count: 'min' });
    assert.deepEqual(wrong({ count: 10 }), { count: 'max' });
    assert.deepEqual(wrong({ count: '3' }), { count: 'type' });
    assert.deepEqual(wrong({ day: '2026-02-30' }), { day: 'date' });
    assert.deepEqual(wrong({ gift: true, wrap: ['Bow', 'Ribbon'] }), { wrap: 'option' });
    assert.deepEqual(wrong({ gift: 'yes' }), { gift: 'type' });
    assert.deepEqual(wrong({ who: { $ne: '' } }), { who: 'type' });
  });
  it('does not fall over anything else', () => {
    for (const given of [null, undefined, 'x', 3, []])
      assert.deepEqual(checkAnswers(form, given).problems, { who: 'required', how: 'required' });
  });
});

it('freeName finds the first name that is free', () => {
  assert.equal(freeName([], 'text'), 'text-1');
  assert.equal(freeName([{ name: 'text-1', type: 'text', label: '' }], 'text'), 'text-2');
});

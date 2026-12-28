import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { compile } from 'svelte/compiler';

import { definedProps } from '../src/glue.js';

const dir = join(import.meta.dirname, '..', 'src', 'generated');
const editor = join(dir, '..', 'editor');
const lightbox = join(dir, '..', 'lightbox');
const video = join(dir, '..', 'video');
const cropper = join(dir, '..', 'cropper');
const annotate = join(dir, '..', 'annotate');
const hotspots = join(dir, '..', 'hotspots');
const formBuilder = join(dir, '..', 'form-builder');
const charts = join(dir, '..', 'charts');
const files = [
  dir,
  editor,
  lightbox,
  video,
  cropper,
  annotate,
  hotspots,
  formBuilder,
  charts,
].flatMap((from) =>
  readdirSync(from)
    .filter((f) => f.endsWith('.svelte'))
    .map((f) => join(from, f)),
);
const read = (name: string): string => readFileSync(join(dir, name), 'utf8');

test('every generated component compiles for client and server without warnings', () => {
  assert.ok(files.length >= 17);
  for (const file of files) {
    for (const generate of ['client', 'server'] as const) {
      const { warnings } = compile(readFileSync(file, 'utf8'), { filename: file, generate });
      assert.deepEqual(
        warnings.map((w) => w.message),
        [],
        `${file} (${generate})`,
      );
    }
  }
});

test('the model property is bindable and written back from the model event', () => {
  const source = read('Switch.svelte');
  assert.match(source, /checked = \$bindable\(\)/);
  assert.match(source, /checked = \(event\.currentTarget/);
  assert.match(source, /<bb-switch bind:this=\{el\}/);
});

test('named slots become snippets rendered in a display:contents span', () => {
  const source = read('Card.svelte');
  assert.match(
    source,
    /<span slot="heading" style="display:contents">\{@render heading\(\)\}<\/span>/,
  );
});

test('a snippet that collides with a prop is suffixed', () => {
  assert.match(read('Input.svelte'), /labelSlot/);
});

test('index exports one component per element file', () => {
  for (const from of [
    dir,
    editor,
    lightbox,
    video,
    cropper,
    annotate,
    hotspots,
    formBuilder,
    charts,
  ]) {
    const index = readFileSync(join(from, 'index.js'), 'utf8');
    for (const file of readdirSync(from).filter((f) => f.endsWith('.svelte')))
      assert.ok(index.includes(file), file);
  }
});

test('a prop without an attribute is assigned, not spread', () => {
  const source = read('DatePicker.svelte');
  assert.match(source, /\['isDisabled'\] = isDisabled/);
  assert.doesNotMatch(source, /definedProps\(\{[^}]*isDisabled/);
});

test('no space inside an element: a slot shows its own content while it is empty', () => {
  for (const file of files)
    assert.doesNotMatch(
      readFileSync(file, 'utf8'),
      /<bb-[^>]*\.listeners\}>\s|\{\/if\}\s+[{<]/,
      file,
    );
});

test('definedProps drops undefined values, and false on the server', () => {
  assert.deepEqual(definedProps({ a: 1, b: undefined, c: false }), { a: 1 });
});

test('definedProps drops false for an attribute-named key on the client too', () => {
  const out = definedProps({ 'show-value': false, checked: false });
  assert.equal('show-value' in out, false);
});

test('multi-word props are passed under their attribute name', () => {
  assert.match(read('Progress.svelte'), /definedProps\(\{[^}]*'show-value': showValue/);
  assert.match(read('Dialog.svelte'), /'non-modal': nonModal/);
  assert.match(read('Button.svelte'), /definedProps\(\{ disabled, download, href, loading/);
});

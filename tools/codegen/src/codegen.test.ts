import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { buildModel, cleanModelEvent, sanitizeType, type Cem } from './model.ts';
import { emitTarget, TARGETS } from './run.ts';
import { emitHtmlData, emitWebTypes } from './targets/ide.ts';
import { emitLlms } from './targets/llms.ts';
import { emitStates } from './targets/states.ts';

const fixture = JSON.parse(
  readFileSync(join(import.meta.dirname, 'fixture.cem.json'), 'utf8'),
) as Cem;
const model = buildModel(fixture);
const get = (files: Map<string, string>, name: string): string => {
  const file = files.get(name);
  assert.ok(file, `missing ${name}`);
  return file;
};

test('model: sorted elements, public props only, model event cleaned', () => {
  assert.deepEqual(
    model.map((e) => e.tag),
    ['bb-panel', 'bb-toggle'],
  );
  const toggle = model.find((e) => e.tag === 'bb-toggle');
  assert.deepEqual(
    toggle?.props.map((p) => p.name),
    ['pressed', 'tone'],
  );
  assert.deepEqual(toggle?.model, { prop: 'pressed', event: 'change' });
  assert.equal(toggle?.module, 'bonbon-ui/toggle');
  const panel = model.find((e) => e.tag === 'bb-panel');
  assert.equal(panel?.props.find((p) => p.name === 'maxItems')?.attr, 'max-items');
  assert.equal(panel?.events.find((e) => e.name === 'bb-open')?.detail, '{ id: string }');
  assert.equal(panel?.events.find((e) => e.name === 'bb-after-open')?.suffix, 'AfterOpen');
});

test('model: types that name unknown identifiers are widened', () => {
  assert.equal(sanitizeType('IconName | (string & {})'), 'string');
  assert.equal(sanitizeType('Foo'), 'unknown');
  assert.equal(sanitizeType('File[]'), 'File[]');
  assert.equal(sanitizeType("| 'a'\n | 'b'"), "'a' | 'b'");
  assert.equal(sanitizeType('{ a: Foo }'), '{ a: Foo }');
  const format = '((value: number) => string) | undefined';
  assert.equal(sanitizeType(format), format);
  assert.equal(sanitizeType('(item: Foo) => void'), 'unknown');
  assert.equal(cleanModelEvent('(input,'), 'input');
  assert.equal(cleanModelEvent('(bb-change)'), 'bb-change');
});

test('react: names, typed events, attributes meta', () => {
  const files = emitTarget('react', model);
  const toggle = get(files, 'toggle.ts');
  assert.match(toggle, /export const Toggle = createWrapper/);
  assert.match(toggle, /onChange\?: \(event: Event\) => void/);
  assert.match(
    get(files, 'panel.ts'),
    /onOpen\?: \(event: CustomEvent<\{ id: string \}>\) => void/,
  );
  assert.match(get(files, 'panel.ts'), /onAfterOpen\?: \(event: Event\) => void/);
  assert.match(get(files, 'index.ts'), /export \* from '\.\/toggle\.js'/);
});

test('vue: v-model prop, update emits and named slot types', () => {
  const files = emitTarget('vue', model);
  const toggle = get(files, 'toggle.ts');
  assert.match(toggle, /modelValue:/);
  assert.match(toggle, /'update:modelValue'/);
  assert.match(toggle, /model: \{ prop: 'pressed', event: 'change' \}/);
  const panel = get(files, 'panel.ts');
  assert.match(panel, /footer\?: \(\) => unknown/);
  assert.match(panel, /'bb-open'/);
  assert.match(get(files, 'index.ts'), /BbToggle/);
});

test('svelte: bindable model, colliding slot snippet is suffixed', () => {
  const files = emitTarget('svelte', model);
  assert.match(get(files, 'Toggle.svelte'), /pressed = \$bindable\(\)/);
  const panel = get(files, 'Panel.svelte');
  assert.match(panel, /headingSlot/);
  assert.match(panel, /<span slot="footer" style="display:contents">/);
  assert.match(get(files, 'index.js'), /export \{ default as Panel \} from '\.\/Panel\.svelte'/);
});

test('angular: standalone component, outputs and a value accessor only for @model', () => {
  const files = emitTarget('angular', model);
  const toggle = get(files, 'toggle.ts');
  assert.match(toggle, /selector: 'bb-toggle'/);
  assert.match(toggle, /class BbToggleValueAccessor/);
  assert.match(get(files, 'panel.ts'), /readonly bbOpen = output</);
  assert.doesNotMatch(get(files, 'panel.ts'), /ValueAccessor/);
});

test('solid: intrinsic element map, prop: and camelCase handlers, no on: namespace', () => {
  const jsx = get(emitTarget('solid', model), 'jsx.ts');
  assert.match(jsx, /'bb-toggle': BbToggleAttributes/);
  assert.match(jsx, /'prop:pressed'\?: boolean/);
  // `change` is a single word: a camelCase handler. `bb-open` has a dash: no handler attribute.
  assert.match(jsx, /onChange\?: \(event: Event\) => void/);
  assert.doesNotMatch(jsx, /'on:|onBbOpen/);
  assert.match(jsx, /declare module '@solidjs\/web\/jsx-runtime'/);
});

test('an element without attributes and events gives files without leftovers', () => {
  const bare = [{ ...model[0]!, props: [], events: [], model: undefined }];
  const text = (target: (typeof TARGETS)[number]) =>
    [...emitTarget(target, bare).values()].join('\n');
  assert.doesNotMatch(text('angular'), /#host|glue\.js|ElementRef/);
  assert.doesNotMatch(text('vue'), /PropType/);
  for (const target of ['solid', 'svelte'] as const)
    assert.doesNotMatch(text(target), /interface Bb\w+Attributes[^{]*\{\s*\}/);
});

test('states, IDE data and the llms stub', () => {
  assert.match(emitStates(model), /'bb-toggle': 'on' \| 'off'/);
  const html = JSON.parse(emitHtmlData(model)) as { tags: { name: string }[] };
  assert.deepEqual(
    html.tags.map((t) => t.name),
    ['bb-panel', 'bb-toggle'],
  );
  const web = JSON.parse(emitWebTypes(model, '1.2.3')) as { version: string };
  assert.equal(web.version, '1.2.3');
  const llms = emitLlms(model);
  assert.match(get(llms, 'llms.txt'), /- bb-toggle:/);
  assert.ok(llms.has('llms-full.txt') && llms.has('api.json'));
});

test('a new element in the manifest yields wrappers for every target with no generator change', () => {
  const extended = structuredClone(fixture);
  extended.modules?.push({
    path: 'dist/components/gizmo/class.js',
    declarations: [
      {
        kind: 'class',
        name: 'BbGizmo',
        tagName: 'bb-gizmo',
        description: 'A brand new element.',
        attributes: [{ name: 'size', fieldName: 'size', type: { text: "'sm' | 'lg'" } }],
        events: [{ name: 'bb-wiggle', type: { text: 'CustomEvent<{ amount: number }>' } }],
      },
    ],
  } as never);
  const next = buildModel(extended);
  assert.equal(next.length, model.length + 1);
  const names: Record<string, string> = {
    react: 'gizmo.ts',
    vue: 'gizmo.ts',
    svelte: 'Gizmo.svelte',
    angular: 'gizmo.ts',
  };
  for (const target of TARGETS) {
    const files = emitTarget(target, next);
    if (target === 'solid') assert.match(get(files, 'jsx.ts'), /'bb-gizmo': BbGizmoAttributes/);
    else assert.match(get(files, names[target] as string), /gizmo|Gizmo/);
  }
});

test('output is deterministic and independent of manifest order', () => {
  const reversed = structuredClone(fixture);
  reversed.modules?.reverse();
  for (const target of TARGETS) {
    const a = [...emitTarget(target, model)];
    const b = [...emitTarget(target, buildModel(reversed))];
    assert.deepEqual(a, b, target);
  }
});

const realCem = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  'packages',
  'core',
  'dist',
  'custom-elements.json',
);
test('the real manifest generates every target', { skip: !existsSync(realCem) }, () => {
  const real = buildModel(JSON.parse(readFileSync(realCem, 'utf8')) as Cem);
  assert.ok(real.length >= 17);
  for (const target of TARGETS) assert.ok(emitTarget(target, real).size >= 3, target);
  assert.ok(real.some((e) => e.tag === 'bb-accordion-item'));
  assert.ok(real.some((e) => e.tag === 'bb-radio-group'));
});

const editorCem = join(import.meta.dirname, '../../../packages/editor/dist/custom-elements.json');
test(
  'the editor has wrappers of its own, that load its own package',
  {
    skip: !existsSync(editorCem),
  },
  () => {
    const editor = buildModel(JSON.parse(readFileSync(editorCem, 'utf8')) as Cem);
    assert.deepEqual(
      editor.map((e) => [e.tag, e.module]),
      [
        ['bb-editor', '@bonbon-ui/editor'],
        ['bb-rich-text', '@bonbon-ui/editor/rich-text'],
      ],
    );
    const upload = editor[0]?.props.find((p) => p.name === 'upload');
    assert.equal(upload?.type, '((file: File) => Promise<string>) | undefined');
    assert.equal(upload?.attr, undefined);
    // The viewer alone must not bring the editor with it.
    assert.doesNotMatch(
      get(emitTarget('react', editor, 'editor'), 'rich-text.ts'),
      /from '@bonbon-ui\/editor';/,
    );
    assert.match(get(emitTarget('vue', editor, 'editor'), 'index.ts'), /const BonbonEditorVue/);
    assert.match(get(emitTarget('angular', editor, 'editor'), 'index.ts'), /const BONBON_EDITOR/);
    assert.match(get(emitLlms(editor), 'llms.txt'), /- bb-editor:/);
  },
);

const cropperCem = join(import.meta.dirname, '../../../packages/cropper/dist/custom-elements.json');
test('the cropper has wrappers of its own as well', { skip: !existsSync(cropperCem) }, () => {
  const cropper = buildModel(JSON.parse(readFileSync(cropperCem, 'utf8')) as Cem);
  assert.deepEqual(
    cropper.map((e) => [e.tag, e.module]),
    [['bb-cropper', '@bonbon-ui/cropper']],
  );
});

const annotateCem = join(
  import.meta.dirname,
  '../../../packages/annotate/dist/custom-elements.json',
);
test('the annotator has wrappers of its own as well', { skip: !existsSync(annotateCem) }, () => {
  const annotate = buildModel(JSON.parse(readFileSync(annotateCem, 'utf8')) as Cem);
  assert.deepEqual(
    annotate.map((e) => [e.tag, e.module]),
    [['bb-annotate', '@bonbon-ui/annotate']],
  );
});

const hotspotsCem = join(
  import.meta.dirname,
  '../../../packages/hotspots/dist/custom-elements.json',
);
test('the hotspots have wrappers of their own as well', { skip: !existsSync(hotspotsCem) }, () => {
  const hotspots = buildModel(JSON.parse(readFileSync(hotspotsCem, 'utf8')) as Cem);
  assert.deepEqual(hotspots.map((e) => [e.tag, e.module]).sort(), [
    ['bb-hotspot', '@bonbon-ui/hotspots'],
    ['bb-hotspots', '@bonbon-ui/hotspots'],
  ]);
});

const formCem = join(
  import.meta.dirname,
  '../../../packages/form-builder/dist/custom-elements.json',
);
test('the form builder has wrappers of its own as well', { skip: !existsSync(formCem) }, () => {
  const form = buildModel(JSON.parse(readFileSync(formCem, 'utf8')) as Cem);
  assert.deepEqual(
    form.map((e) => [e.tag, e.module]),
    [
      ['bb-form-builder', '@bonbon-ui/form-builder'],
      ['bb-form-view', '@bonbon-ui/form-builder/form-view'],
    ],
  );
  // A dash in the name of a package is not one in the name of a constant.
  assert.match(
    get(emitTarget('vue', form, 'form-builder'), 'index.ts'),
    /const BonbonFormBuilderVue/,
  );
  assert.match(
    get(emitTarget('angular', form, 'form-builder'), 'index.ts'),
    /const BONBON_FORM_BUILDER = /,
  );
});

const lightboxCem = join(
  import.meta.dirname,
  '../../../packages/lightbox/dist/custom-elements.json',
);
test('the lightbox has wrappers of its own as well', { skip: !existsSync(lightboxCem) }, () => {
  const lightbox = buildModel(JSON.parse(readFileSync(lightboxCem, 'utf8')) as Cem);
  assert.deepEqual(
    lightbox.map((e) => [e.tag, e.module]),
    [['bb-lightbox', '@bonbon-ui/lightbox']],
  );
  // What it takes from the dialog is there, too.
  for (const name of ['open', 'label', 'index', 'autoplay', 'thumbnails'])
    assert.ok(
      lightbox[0]?.props.some((p) => p.name === name),
      name,
    );
  assert.match(get(emitTarget('vue', lightbox, 'lightbox'), 'index.ts'), /const BonbonLightboxVue/);
  assert.match(
    get(emitTarget('angular', lightbox, 'lightbox'), 'index.ts'),
    /const BONBON_LIGHTBOX/,
  );
});

import { modelProp, type ElementModel } from '../model.ts';
import { HEADER, jsdoc, key, q } from '../util.ts';
import type { Files } from './react.ts';

const fileName = (el: ElementModel): string => el.tag.replace(/^bb-/, '');
const vueName = (el: ElementModel): string => `Bb${el.pascal}`;

const runtimeType = (kind: string): string =>
  kind === 'boolean'
    ? 'Boolean'
    : kind === 'string'
      ? 'String'
      : kind === 'number'
        ? 'Number'
        : 'null';

function propDef(type: string, kind: string): string {
  const rt = runtimeType(kind);
  // Vue reads `PropType<unknown>` as the type of the default, so nothing would fit.
  if (type === 'unknown') return `{ type: null, default: undefined }`;
  if (kind === 'other') return `{ type: null as unknown as PropType<${type}>, default: undefined }`;
  return `{ type: ${rt} as PropType<${type}>, default: undefined }`;
}

function elementFile(el: ElementModel): string {
  const N = vueName(el);
  const mp = modelProp(el);
  const props = el.props.map(
    (p) => `${jsdoc([p.description], '    ')}    ${key(p.name)}: ${propDef(p.type, p.kind)},`,
  );
  if (el.model && mp) {
    props.push(
      `${jsdoc([`v-model value: two-way binding for ${mp.name}.`], '    ')}    modelValue: ${propDef(mp.type, mp.kind)},`,
    );
  }
  const emits = el.events.map(
    (e) =>
      `    ${key(e.name)}: (_event: ${e.detail ? `CustomEvent<${e.detail}>` : 'Event'}) => true,`,
  );
  if (el.model && mp) {
    emits.push(`    'update:modelValue': (_value: ${mp.type}) => true,`);
    emits.push(`    ${key(`update:${mp.name}`)}: (_value: ${mp.type}) => true,`);
  }
  const slotTypes = el.slots.map((s) => `    ${key(s.ident)}?: () => unknown;`);
  const propMeta = el.props
    .map(
      (p) =>
        `    { name: ${q(p.name)}, attr: ${p.attr ? q(p.attr) : 'undefined'}, kind: ${q(p.kind)} },`,
    )
    .join('\n');
  const meta = `{
  tag: ${q(el.tag)},
  props: [
${propMeta}
  ],
  events: [${el.events.map((e) => q(e.name)).join(', ')}],
  slots: [${el.slots.map((s) => `{ name: ${q(s.name)}, ident: ${q(s.ident)} }`).join(', ')}],
  model: ${el.model && mp ? `{ prop: ${q(mp.name)}, event: ${q(el.model.event)} }` : 'undefined'},
}`;
  return `${HEADER}import '${el.module}';
import { defineComponent${el.props.length ? ', type PropType' : ''}${slotTypes.length ? ', type SlotsType' : ''} } from 'vue';
import { renderElement, type ElementMeta } from '../runtime.js';

const META: ElementMeta = ${meta};

${jsdoc([el.summary || el.description])}export const ${N} = defineComponent({
  name: ${q(N)},
  props: {
${props.join('\n')}
  },
  emits: {
${emits.join('\n')}
  },
${slotTypes.length ? `  slots: Object as SlotsType<{\n${slotTypes.join('\n')}\n  }>,\n` : ''}
  setup(props, { emit, slots }) {
    return () =>
      renderElement(
        META,
        props as Record<string, unknown>,
        emit as (event: string, ...args: unknown[]) => void,
        slots as Record<string, (() => unknown) | undefined>,
      );
  },
});
`;
}

export function emitVue(elements: ElementModel[], plugin = 'BonbonVue'): Files {
  const files: Files = new Map();
  for (const el of elements) files.set(`${fileName(el)}.ts`, elementFile(el));
  const names = elements.map(vueName);
  const index = `${HEADER}import type { Plugin } from 'vue';
${elements.map((el) => `import { ${vueName(el)} } from './${fileName(el)}.js';`).join('\n')}

export {
${names.map((n) => `  ${n},`).join('\n')}
};
export * from './states.js';

/** Every generated wrapper, keyed by component name. */
export const components = {
${names.map((n) => `  ${n},`).join('\n')}
};

/** Registers every wrapper globally: \`app.use(${plugin})\`. */
export const ${plugin}: Plugin = {
  install(app) {
    for (const [name, component] of Object.entries(components)) app.component(name, component);
  },
};

declare module 'vue' {
  interface GlobalComponents {
${names.map((n) => `    ${n}: typeof ${n};`).join('\n')}
  }
}
`;
  files.set('index.ts', index);
  return files;
}

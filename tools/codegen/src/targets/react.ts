import type { ElementModel } from '../model.ts';
import { HEADER, jsdoc, key, q } from '../util.ts';

export type Files = Map<string, string>;

const fileName = (el: ElementModel): string => el.tag.replace(/^bb-/, '');

/** An interface, or an empty object type when there are no members (lint forbids empty interfaces). */
export const block = (name: string, body: string): string =>
  body.trim() === ''
    ? `export type ${name} = Record<never, never>;`
    : `export interface ${name} {\n${body}\n}`;

function elementFile(el: ElementModel): string {
  const P = el.pascal;
  const props = el.props
    .map(
      (p) =>
        `${jsdoc([p.description, p.default ? `Default: ${p.default}` : undefined], '  ')}  ${key(p.name)}?: ${p.type};`,
    )
    .join('\n');
  const events = el.events
    .map(
      (e) =>
        `${jsdoc([e.description], '  ')}  on${e.suffix}?: (event: ${e.detail ? `CustomEvent<${e.detail}>` : 'Event'}) => void;`,
    )
    .join('\n');
  const propMeta = el.props
    .map(
      (p) =>
        `  { name: ${q(p.name)}, attr: ${p.attr ? q(p.attr) : 'undefined'}, kind: ${q(p.kind)} },`,
    )
    .join('\n');
  const eventMeta = el.events
    .map((e) => `  { prop: ${q(`on${e.suffix}`)}, event: ${q(e.name)} },`)
    .join('\n');
  return `${HEADER}import '${el.module}';
import type { ${el.className} } from '${el.module}';
import { createWrapper, type PropMeta, type EventMeta, type WrapperProps } from '../runtime.js';

${jsdoc([`Own properties of ${el.tag}.`])}${block(`${P}OwnProps`, props)}

${jsdoc([`Typed event handlers of ${el.tag}.`])}${block(`${P}Events`, events)}

export type ${P}Props = WrapperProps<${el.className}, ${P}OwnProps, ${P}Events>;

const PROPS: readonly PropMeta[] = [
${propMeta}
];
const EVENTS: readonly EventMeta[] = [
${eventMeta}
];

${jsdoc([el.summary || el.description])}export const ${P} = createWrapper<${el.className}, ${P}Props>(${q(el.tag)}, ${q(P)}, PROPS, EVENTS);
`;
}

export function emitReact(elements: ElementModel[]): Files {
  const files: Files = new Map();
  for (const el of elements) files.set(`${fileName(el)}.ts`, elementFile(el));
  const index =
    HEADER +
    elements.map((el) => `export * from './${fileName(el)}.js';`).join('\n') +
    "\nexport * from './states.js';\n";
  files.set('index.ts', index);
  return files;
}

import { modelProp, type ElementModel } from '../model.ts';
import { HEADER, jsdoc, key, q } from '../util.ts';
import type { Files } from './react.ts';

/**
 * Solid has no wrapper components: users write plain `<bb-switch>`. This target emits the JSX
 * attribute types for every element: kebab-case attributes, `prop:` property assignments and
 * `on:` listeners, plus the intrinsic-element map.
 */
export function emitSolid(elements: ElementModel[]): Files {
  const files: Files = new Map();
  const blocks = elements.map((el) => {
    const P = el.pascal;
    const attrs = el.props
      .filter((p) => p.attr)
      .map(
        (p) =>
          `${jsdoc([p.description], '  ')}  ${key(p.attr as string)}?: ${p.kind === 'boolean' ? 'boolean' : p.type};`,
      )
      .join('\n');
    const propNs = el.props
      .map(
        (p) =>
          `${jsdoc([`Sets the ${p.name} property.`], '  ')}  ${q(`prop:${p.name}`)}?: ${p.type};`,
      )
      .join('\n');
    const evNs = el.events
      .map(
        (e) =>
          `  ${q(`on:${e.name}`)}?: (event: ${e.detail ? `CustomEvent<${e.detail}>` : 'Event'}) => void;`,
      )
      .join('\n');
    const mp = modelProp(el);
    return `${jsdoc([el.summary || el.description, mp ? `Two-way: pass ${q(`prop:${mp.name}`)} and an ${q(`on:${el.model?.event ?? ''}`)} handler.` : undefined])}export interface Bb${P}Attributes extends BonbonBaseAttributes {
${[attrs, propNs, evNs].filter(Boolean).join('\n')}
}`;
  });
  const map = elements.map((el) => `  ${q(el.tag)}: Bb${el.pascal}Attributes;`).join('\n');
  files.set(
    'jsx.ts',
    `${HEADER}/** Attributes every element accepts (the real JSX attribute set comes from the Solid JSX namespace). */
export interface BonbonBaseAttributes {
  id?: string;
  class?: string;
  style?: string | Record<string, string | number | undefined>;
  slot?: string;
  ref?: unknown;
  children?: unknown;
  [dataAttribute: \`data-\${string}\`]: string | number | boolean | undefined;
  [ariaAttribute: \`aria-\${string}\`]: string | number | boolean | undefined;
  [name: \`on\${string}\`]: unknown;
}

${blocks.join('\n\n')}

/** Intrinsic element map: tag name to attribute type. */
export interface BonbonIntrinsicElements {
${map}
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends BonbonIntrinsicElements {}
  }
}
`,
  );
  files.set('index.ts', `${HEADER}export * from './jsx.js';\nexport * from './states.js';\n`);
  return files;
}

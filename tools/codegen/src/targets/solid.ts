import { modelProp, type ElementModel } from '../model.ts';
import { HEADER, jsdoc, key, q } from '../util.ts';
import type { Files } from './react.ts';

/**
 * Solid has no wrapper components: users write plain `<bb-switch>`. This target emits the JSX
 * attribute types for every element: kebab-case attributes, `prop:` property assignments and
 * camelCase handlers for single-word events (`onChange`), plus the intrinsic-element map.
 *
 * Solid 2 removed the `on:` namespace (its compiler rejects it). An event whose name has a dash
 * (`bb-close`) has no handler attribute: listen with a `ref` callback and `addEventListener`.
 */
/** `change` -> `onChange`: the camelCase handler attribute Solid 2 maps back to the event. */
function handlerName(event: string): string {
  return `on${event.charAt(0).toUpperCase()}${event.slice(1)}`;
}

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
      .filter((e) => !e.name.includes('-'))
      .map(
        (e) =>
          `  ${handlerName(e.name)}?: (event: ${e.detail ? `CustomEvent<${e.detail}>` : 'Event'}) => void;`,
      )
      .join('\n');
    const mp = modelProp(el);
    const modelEvent = el.model?.event ?? '';
    const modelHandler = modelEvent.includes('-')
      ? `a \`ref\` listener for ${q(modelEvent)}`
      : `an ${handlerName(modelEvent)} handler`;
    const doc = jsdoc([
      el.summary || el.description,
      mp ? `Two-way: pass ${q(`prop:${mp.name}`)} and ${modelHandler}.` : undefined,
    ]);
    const body = [attrs, propNs, evNs].filter(Boolean).join('\n');
    return body
      ? `${doc}export interface Bb${P}Attributes extends BonbonBaseAttributes {\n${body}\n}`
      : `${doc}export type Bb${P}Attributes = BonbonBaseAttributes;`;
  });
  const map = elements.map((el) => `  ${q(el.tag)}: Bb${el.pascal}Attributes;`).join('\n');
  files.set(
    'jsx.ts',
    `${HEADER}// Loads Solid's JSX module so the augmentation at the end of this file can find it.
import type {} from '@solidjs/web/jsx-runtime';

/** Attributes every element accepts (the real JSX attribute set comes from the Solid JSX namespace). */
export interface BonbonBaseAttributes {
  id?: string;
  class?: string;
  style?: string | Record<string, string | number | undefined>;
  slot?: string;
  title?: string;
  role?: string;
  hidden?: boolean;
  tabindex?: number | string;
  ref?: (element: HTMLElement) => void;
  onClick?: (event: MouseEvent) => void;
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

// Solid 2 types JSX from its own module (jsxImportSource "@solidjs/web"), not from a global namespace.
declare module '@solidjs/web/jsx-runtime' {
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

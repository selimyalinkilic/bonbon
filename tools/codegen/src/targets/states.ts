import type { ElementModel } from '../model.ts';
import { HEADER, jsdoc, q } from '../util.ts';

/** Typed `data-state` maps for @bonbon-ui/testing: `StateOf<'bb-switch'>` is `'on' | 'off'`. */
export function emitStates(elements: ElementModel[]): string {
  const withStates = elements.filter((e) => e.states.length > 0);
  const rows = withStates.map((e) => `  ${q(e.tag)}: ${e.states.map(q).join(' | ')};`).join('\n');
  return `${HEADER}${jsdoc(['The data-state vocabulary of every element that declares one.'])}export interface BbStateMap {
${rows}
}

export type BbStatefulTag = keyof BbStateMap;

${jsdoc(["The values of an element's data-state attribute."])}export type StateOf<T extends BbStatefulTag> = BbStateMap[T];
`;
}

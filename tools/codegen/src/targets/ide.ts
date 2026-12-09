import type { ElementModel } from '../model.ts';

const literalValues = (type: string): string[] => {
  const out: string[] = [];
  for (const part of type.split('|')) {
    const m = /^\s*'([^']*)'\s*$/.exec(part);
    if (m?.[1] !== undefined) out.push(m[1]);
  }
  return out;
};

/** VS Code custom data (html.customData). */
export function emitHtmlData(elements: ElementModel[]): string {
  const data = {
    version: 1.1,
    tags: elements.map((el) => ({
      name: el.tag,
      description: [el.summary, el.description].filter(Boolean).join('\n\n'),
      attributes: el.props
        .filter((p) => p.attr)
        .map((p) => {
          const values = literalValues(p.type);
          return {
            name: p.attr,
            description: p.description,
            ...(p.kind === 'boolean' ? { valueSet: 'v' } : {}),
            ...(values.length > 0 ? { values: values.map((name) => ({ name })) } : {}),
          };
        }),
    })),
    valueSets: [{ name: 'v', values: [] }],
  };
  return `${JSON.stringify(data, null, 2)}\n`;
}

/** JetBrains web-types. */
export function emitWebTypes(elements: ElementModel[], version: string): string {
  const data = {
    $schema: 'https://json.schemastore.org/web-types',
    name: 'bonbon-ui',
    version,
    'js-types-syntax': 'typescript',
    'description-markup': 'markdown',
    contributions: {
      html: {
        elements: elements.map((el) => ({
          name: el.tag,
          description: [el.summary, el.description].filter(Boolean).join('\n\n'),
          attributes: el.props
            .filter((p) => p.attr)
            .map((p) => ({
              name: p.attr,
              description: p.description,
              value: p.kind === 'boolean' ? { type: 'boolean' } : { type: p.type },
            })),
          events: el.events.map((e) => ({ name: e.name, description: e.description })),
          slots: el.slots.map((s) => ({
            name: s.name === '' ? 'default' : s.name,
            description: s.description,
          })),
        })),
      },
    },
  };
  return `${JSON.stringify(data, null, 2)}\n`;
}

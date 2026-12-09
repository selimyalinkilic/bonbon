import type { ElementModel } from '../model.ts';

/**
 * STUB. Produces the three files of the consumer skill (PLAN section 10.2): llms.txt (index),
 * llms-full.txt (one section per element) and api.json (the normalised model). WP-31 replaces
 * the prose; the data flow (CEM -> model -> files) is final.
 */
export function emitLlms(elements: ElementModel[]): Map<string, string> {
  const files = new Map<string, string>();
  files.set(
    'llms.txt',
    `# Bonbon\n\n> Pastel Web Components library. One section per element; details in llms-full.txt.\n\n## Elements\n\n${elements
      .map((el) => `- ${el.tag}: ${el.summary || el.description.split('\n')[0] || ''}`)
      .join('\n')}\n`,
  );
  files.set(
    'llms-full.txt',
    `# Bonbon API\n\n${elements
      .map((el) => {
        const lines = [`## ${el.tag}`, '', el.description];
        if (el.props.length)
          lines.push(
            '',
            'Properties:',
            ...el.props.map((p) => `- ${p.attr ?? p.name}: ${p.type}. ${p.description}`),
          );
        if (el.events.length)
          lines.push(
            '',
            'Events:',
            ...el.events.map(
              (e) => `- ${e.name}${e.detail ? ` (${e.detail})` : ''}. ${e.description}`,
            ),
          );
        if (el.slots.length)
          lines.push(
            '',
            'Slots:',
            ...el.slots.map((s) => `- ${s.name === '' ? '(default)' : s.name}. ${s.description}`),
          );
        if (el.model) lines.push('', `Two-way model: ${el.model.prop} via ${el.model.event}.`);
        return lines.join('\n');
      })
      .join('\n\n')}\n`,
  );
  files.set('api.json', `${JSON.stringify({ elements }, null, 2)}\n`);
  return files;
}

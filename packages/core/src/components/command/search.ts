import { fold } from '../../internal/intl.js';

export interface Command {
  /** The child it stands for. */
  readonly element: HTMLElement;
  readonly text: string;
  readonly group: string;
  readonly keywords: string;
}

/**
 * The commands with every word of the query in their text, group or keywords; those with the words
 * at the start of the text come first. Commands of one group stay together.
 */
export function search(all: readonly Command[], query: string, lang: string): Command[] {
  const words = fold(query, lang).split(' ').filter(Boolean);
  const found = all.flatMap((command) => {
    const text = fold(command.text, lang);
    const more = fold(`${command.group} ${command.keywords}`, lang);
    let score = 0;
    for (const word of words) {
      if (text.startsWith(word)) score += 4;
      else if (text.includes(` ${word}`)) score += 3;
      else if (text.includes(word)) score += 2;
      else if (more.includes(word)) score += 1;
      else return [];
    }
    return [{ command, score }];
  });
  // Groups in the order of their best command; `sort` keeps the order of equals.
  const best = new Map<string, number>();
  for (const { command, score } of found)
    best.set(command.group, Math.max(best.get(command.group) ?? 0, score));
  const place = [...best.keys()];
  return found
    .sort((a, b) => {
      const [x, y] = [a.command.group, b.command.group];
      return x === y
        ? b.score - a.score
        : best.get(y)! - best.get(x)! || place.indexOf(x) - place.indexOf(y);
    })
    .map(({ command }) => command);
}

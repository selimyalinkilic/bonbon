import { createInterface, emitKeypressEvents, type Key } from 'node:readline';

import { CreateError, type Ask, type Choice } from './io.js';

const stopped = (): CreateError => new CreateError('Stopped. Nothing was written.');

const paint = (code: number, text: string): string =>
  process.env['NO_COLOR'] ? text : `\u001B[${code}m${text}\u001B[0m`;
const bold = (text: string): string => paint(1, text);
const dim = (text: string): string => paint(2, text);

/** The lines of a list to choose from. */
export function listLines(choices: Choice[], at: number, width: number): string[] {
  const wide = Math.max(...choices.map(({ label }) => label.length));
  return choices.map(({ label, hint }, index) => {
    const mark = index === at ? '›' : ' ';
    // A line that wraps would not be painted over.
    const room = Math.max(width - wide - 7, 0);
    const more = hint && hint.length > room ? `${hint.slice(0, Math.max(room - 1, 0))}…` : hint;
    const name = label.padEnd(wide);
    return `  ${mark} ${index === at ? bold(name) : name}${more && room > 8 ? `  ${dim(more)}` : ''}`;
  });
}

/** The place after a key; letters go to the next entry that begins with them. */
export function move(choices: Choice[], at: number, key: Pick<Key, 'name'>): number {
  const count = choices.length;
  if (key.name === 'up') return (at + count - 1) % count;
  if (key.name === 'down') return (at + 1) % count;
  if (key.name === 'home') return 0;
  if (key.name === 'end') return count - 1;
  if (key.name?.length === 1)
    for (let step = 1; step <= count; step++) {
      const next = (at + step) % count;
      if (choices[next]!.label.toLowerCase().startsWith(key.name)) return next;
    }
  return at;
}

export function terminal(input: NodeJS.ReadStream, output: NodeJS.WriteStream): Ask {
  return {
    text: (question, fallback) =>
      new Promise((resolve, reject) => {
        const line = createInterface({ input, output });
        let answered = false;
        line.on('close', () => !answered && reject(stopped()));
        line.question(`${bold(question)} ${dim(`(${fallback})`)} `, (answer) => {
          answered = true;
          line.close();
          resolve(answer.trim() || fallback);
        });
      }),
    choose: (question, choices) =>
      new Promise((resolve, reject) => {
        let at = 0;
        const paintAll = (again: boolean): void => {
          if (again) output.write(`\u001B[${choices.length}A`);
          for (const line of listLines(choices, at, output.columns || 80))
            output.write(`\u001B[2K${line}\n`);
        };
        const end = (): void => {
          input.off('keypress', onKey);
          input.setRawMode(false);
          input.pause();
          // The list goes, the answer stays.
          output.write(`\u001B[${choices.length + 1}A\u001B[0J`);
        };
        const onKey = (_: string, key: Key): void => {
          if (key.name === 'escape' || (key.ctrl && (key.name === 'c' || key.name === 'd'))) {
            end();
            reject(stopped());
          } else if (key.name === 'return' || key.name === 'enter') {
            end();
            output.write(`${bold(question)} ${choices[at]!.label}\n`);
            resolve(choices[at]!.value);
          } else {
            at = move(choices, at, key);
            paintAll(true);
          }
        };
        output.write(`${bold(question)} ${dim('(arrow keys, then Enter)')}\n`);
        paintAll(false);
        emitKeypressEvents(input);
        input.setRawMode(true);
        input.resume();
        input.on('keypress', onKey);
      }),
  };
}

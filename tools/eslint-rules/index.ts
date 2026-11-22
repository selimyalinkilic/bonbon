/**
 * Custom ESLint rules for Bonbon (docs/PLAN.md section 3.2 item 6 and section 11.3).
 *
 * bonbon/no-literal-duration: inside `css` tagged templates every duration must come from the
 * motion tokens (`var(--bb-dur*)`, `var(--bb-ease*)`). Literal times are an error, except the
 * allow-list: `0s`, `120ms` (reduced-motion fade) and `200ms` (color transitions).
 */
import type { Rule } from 'eslint';

export const ALLOWED_DURATIONS: readonly string[] = ['0s', '120ms', '200ms'];

// A number followed by `s` or `ms`, not part of an identifier, custom property name or longer unit.
const DURATION = /(?<![\w.#-])(\d*\.?\d+)(ms|s)(?![\w-])/g;

/** Return the literal durations in a piece of CSS text (comments are ignored). */
export function findLiteralDurations(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, (m) => ' '.repeat(m.length));
  const found: string[] = [];
  for (const m of withoutComments.matchAll(DURATION)) {
    const value = m[0];
    const numeric = Number(m[1]);
    const normalized = numeric === 0 ? '0s' : value;
    if (!ALLOWED_DURATIONS.includes(normalized)) found.push(value);
  }
  return found;
}

const noLiteralDuration: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow literal durations in css templates; use the --bb-dur* tokens.',
    },
    schema: [],
    messages: {
      literal:
        'Literal duration "{{value}}" in a css template. Use var(--bb-dur*) or var(--bb-ease*) ' +
        '(allowed literals: 0s, 120ms, 200ms).',
    },
  },
  create(context) {
    return {
      TaggedTemplateExpression(node) {
        const tag = node.tag;
        if (tag.type !== 'Identifier' || tag.name !== 'css') return;
        for (const quasi of node.quasi.quasis) {
          for (const value of findLiteralDurations(quasi.value.raw)) {
            context.report({ node: quasi, messageId: 'literal', data: { value } });
          }
        }
      },
    };
  },
};

export const plugin = {
  meta: { name: 'eslint-plugin-bonbon' },
  rules: { 'no-literal-duration': noLiteralDuration },
};

/**
 * Standards rules (PLAN addendum 18.1 and 18.3).
 *
 * bonbon/no-vendor-prefix: no `-webkit-`/`-moz-`/`-ms-` properties, values or pseudos and no
 *   `zoom` property inside `css` templates.
 * bonbon/no-unsafe-sinks: no `eval`, `new Function`, string timers, `innerHTML`/`outerHTML`
 *   writes, `insertAdjacentHTML`, `document.write` or `navigator.userAgent`.
 */
import type { Rule } from 'eslint';

const VENDOR = /(?<![\w-])-(?:webkit|moz|ms|o)-[a-z][a-z-]*/gi;
const ZOOM = /(?<![\w-])zoom\s*:/gi;
const COMMENT = /\/\*[\s\S]*?\*\//g;

/** Vendor-prefixed names and `zoom` declarations found in a piece of CSS text. */
export function findVendorSpecific(css: string): string[] {
  const clean = css.replace(COMMENT, (m) => ' '.repeat(m.length));
  const found = [...clean.matchAll(VENDOR)].map((m) => m[0]);
  for (const m of clean.matchAll(ZOOM)) found.push(m[0].replace(/\s*:$/, ''));
  return found;
}

const noVendorPrefix: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow vendor-prefixed and non-standard CSS in css templates.' },
    schema: [],
    messages: {
      vendor: 'Vendor-specific or non-standard CSS "{{value}}". Use the standard feature.',
    },
  },
  create(context) {
    return {
      TaggedTemplateExpression(node) {
        const tag = node.tag;
        if (tag.type !== 'Identifier' || (tag.name !== 'css' && tag.name !== 'unsafeCSS')) return;
        for (const quasi of node.quasi.quasis) {
          for (const value of findVendorSpecific(quasi.value.raw)) {
            context.report({ node: quasi, messageId: 'vendor', data: { value } });
          }
        }
      },
    };
  },
};

type Node = Rule.Node;

const isId = (n: unknown, name: string): boolean =>
  typeof n === 'object' &&
  n !== null &&
  (n as { type: string; name?: string }).type === 'Identifier' &&
  (n as { name?: string }).name === name;

/** `window.navigator`, `globalThis.navigator` or bare `navigator`. */
function isNavigator(n: Node | Rule.Node['parent'] | object): boolean {
  const node = n as { type: string; name?: string; object?: object; property?: object };
  if (isId(node, 'navigator')) return true;
  return (
    node.type === 'MemberExpression' &&
    (isId(node.object, 'window') || isId(node.object, 'globalThis') || isId(node.object, 'self')) &&
    isId(node.property, 'navigator')
  );
}

function memberName(node: {
  property: { type: string; name?: string; value?: unknown };
  computed: boolean;
}): string | undefined {
  if (!node.computed && node.property.type === 'Identifier') return node.property.name;
  if (node.property.type === 'Literal' && typeof node.property.value === 'string')
    return node.property.value;
  return undefined;
}

const STRING_TIMER_CALLEES = new Set(['setTimeout', 'setInterval']);

const noUnsafeSinks: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow code and markup sinks that break CSP and Trusted Types.' },
    schema: [],
    messages: {
      sink: '{{what}} is not allowed (CSP / Trusted Types / feature detection).',
    },
  },
  create(context) {
    const report = (node: Rule.Node, what: string): void =>
      context.report({ node, messageId: 'sink', data: { what } });
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (isId(callee, 'eval')) report(node, 'eval()');
        else if (isId(callee, 'Function')) report(node, 'Function()');
        const stringArg = node.arguments[0];
        const isString =
          stringArg !== undefined &&
          (stringArg.type === 'TemplateLiteral' ||
            (stringArg.type === 'Literal' && typeof stringArg.value === 'string'));
        if (callee.type === 'Identifier' && STRING_TIMER_CALLEES.has(callee.name) && isString) {
          report(node, `${callee.name} with a string`);
        }
        if (callee.type === 'MemberExpression') {
          const name = memberName(callee as never);
          if (name !== undefined && STRING_TIMER_CALLEES.has(name) && isString) {
            report(node, `${name} with a string`);
          }
          if (name === 'insertAdjacentHTML') report(node, 'insertAdjacentHTML()');
          if ((name === 'write' || name === 'writeln') && isId(callee.object, 'document')) {
            report(node, `document.${name}()`);
          }
        }
      },
      NewExpression(node) {
        if (isId(node.callee, 'Function')) report(node, 'new Function()');
      },
      AssignmentExpression(node) {
        const left = node.left;
        if (left.type !== 'MemberExpression') return;
        const name = memberName(left as never);
        if (name === 'innerHTML' || name === 'outerHTML') report(node, `${name} assignment`);
      },
      MemberExpression(node) {
        if (memberName(node as never) === 'userAgent' && isNavigator(node.object)) {
          report(node, 'navigator.userAgent');
        }
      },
    };
  },
};

export const rules: Record<string, Rule.RuleModule> = {
  'no-vendor-prefix': noVendorPrefix,
  'no-unsafe-sinks': noUnsafeSinks,
};

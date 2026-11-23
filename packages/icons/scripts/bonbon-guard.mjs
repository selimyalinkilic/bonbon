/**
 * SVGO plugin `bonbon-guard` (PLAN section 7.4).
 *
 * Two phases, used as two plugin entries in `svgo.config.mjs`:
 *  - `pre`  runs on the source before any optimization and rejects what SVGO could otherwise
 *           hide: a missing `viewBox`, `style`/`class`/`transform` attributes, hard-coded colors
 *           and any `fill` other than `none`.
 *  - `post` runs after `preset-default`: enforces the element and attribute allow-list, adds
 *           `pathLength="1"` to every stroked shape, strips `width`/`height` and the decorative
 *           `aria-hidden` from the root.
 * Every violation throws, so the build fails.
 */

export const ALLOWED_ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

export const ALLOWED_ATTRIBUTES = new Set([
  'viewBox',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'width',
  'height',
  'x1',
  'y1',
  'x2',
  'y2',
  'points',
  'pathLength',
]);

/** Allowed on the root only: namespace and the decorative flag the source files carry. */
const ROOT_EXTRA = new Set(['xmlns', 'aria-hidden']);
const SHAPES = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse']);
const FORBIDDEN = ['class', 'style', 'transform', 'id'];

const fail = (message) => {
  throw new Error(`bonbon-guard: ${message}`);
};

function preCheck(node, isRoot) {
  const a = node.attributes;
  if (isRoot && !a.viewBox) fail('the root <svg> has no viewBox');
  for (const name of ['class', 'style', 'transform']) {
    if (name in a) fail(`<${node.name}> has a "${name}" attribute`);
  }
  if ('fill' in a && a.fill !== 'none') fail(`<${node.name}> has fill="${a.fill}" (only "none")`);
  if ('stroke' in a && a.stroke !== 'currentColor' && a.stroke !== 'none') {
    fail(`<${node.name}> has a hard-coded stroke="${a.stroke}" (only "currentColor")`);
  }
}

function postCheck(node, isRoot) {
  const a = node.attributes;
  if (!ALLOWED_ELEMENTS.has(node.name)) fail(`element <${node.name}> is not allowed`);
  for (const name of Object.keys(a)) {
    if (FORBIDDEN.includes(name)) fail(`<${node.name}> has a forbidden "${name}" attribute`);
    if (ALLOWED_ATTRIBUTES.has(name)) continue;
    if (isRoot && ROOT_EXTRA.has(name)) continue;
    fail(`attribute "${name}" on <${node.name}> is not allowed`);
  }
  if ('fill' in a && a.fill !== 'none') fail(`<${node.name}> has fill="${a.fill}"`);
  if ('stroke' in a && a.stroke !== 'currentColor' && a.stroke !== 'none') {
    fail(`<${node.name}> has stroke="${a.stroke}"`);
  }
  if (isRoot) {
    if (!a.viewBox) fail('the root <svg> lost its viewBox');
    if (a.fill !== 'none') fail('the root <svg> must keep fill="none"');
    if (a.stroke !== 'currentColor') fail('the root <svg> must keep stroke="currentColor"');
    delete a.width;
    delete a['aria-hidden'];
  } else if (SHAPES.has(node.name) && a.stroke !== 'none') {
    a.pathLength = '1';
  }
}

/** @param {'pre' | 'post'} phase */
export function bonbonGuard(phase) {
  return {
    name: phase === 'pre' ? 'bonbon-guard-pre' : 'bonbon-guard',
    fn: () => ({
      element: {
        enter(node, parent) {
          const isRoot = parent.type === 'root';
          if (phase === 'pre') preCheck(node, isRoot);
          else postCheck(node, isRoot);
          if (phase === 'post' && isRoot) delete node.attributes.height;
        },
      },
    }),
  };
}

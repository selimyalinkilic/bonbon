/**
 * CEM analyzer plugin: reads the Bonbon JSDoc tags of a component class (PLAN section 8.2) and
 * stores them on the class declaration under `bonbon`:
 *
 *   @tag bb-switch                  -> tagName, customElement: true, custom-element-definition export
 *   @model checked change           -> bonbon.model = { property, event }
 *   @state on | off                 -> bonbon.states = ['on', 'off']
 *   @testid-part track thumb label  -> bonbon.testidParts = [...]
 *   @motion press, slide(thumb)     -> bonbon.motion = ['press', 'slide(thumb)']
 *   @since 0.1.0                    -> bonbon.since = '0.1.0'
 *
 * The standard tags (@slot, @csspart, @cssprop, @fires, @summary) are handled by the analyzer.
 */

/** Plain text of a TS JSDoc tag comment (string or node array). */
function tagText(tag) {
  const c = tag.comment;
  if (c === undefined) return '';
  if (typeof c === 'string') return c.trim();
  return c
    .map((part) => part.text ?? '')
    .join('')
    .trim();
}

const words = (text) => text.split(/\s+/).filter(Boolean);

export function parseBonbonTags(tags) {
  const out = {};
  const bonbon = {};
  for (const tag of tags) {
    const name = tag.tagName.getText();
    const text = tagText(tag);
    switch (name) {
      case 'tag':
        out.tagName = words(text)[0];
        break;
      case 'model': {
        const [property, event] = words(text.replace(/\/\/.*$/, ''));
        if (property && event) bonbon.model = { property, event };
        break;
      }
      case 'state':
        bonbon.states = text
          .replace(/\/\/.*$/, '')
          .split(/[|,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        break;
      case 'testid-part':
        bonbon.testidParts = words(text);
        break;
      case 'motion':
        bonbon.motion = text
          .split(/,(?![^(]*\))/)
          .map((s) => s.trim())
          .filter(Boolean);
        break;
      case 'since':
        bonbon.since = words(text)[0];
        break;
      default:
    }
  }
  if (Object.keys(bonbon).length > 0) out.bonbon = bonbon;
  return out;
}

const isKnobOf = (name, className) =>
  name.startsWith(`--${className.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-`);

/**
 * For a component that extends another one (bb-drawer extends bb-dialog) the analyzer replaces the
 * types of its events with the parent's and copies the parent's CSS knobs. Put the own types back
 * and drop the knobs, which carry the parent's name.
 */
export function restoreOwnApi(decl, ownEventTypes) {
  for (const event of decl.events ?? []) {
    const own = ownEventTypes?.get(event.name);
    if (own) event.type = own;
  }
  if (decl.cssProperties) {
    decl.cssProperties = decl.cssProperties.filter(
      (prop) => !prop.inheritedFrom || !isKnobOf(prop.name, prop.inheritedFrom.name),
    );
  }
}

export function bonbonTagsPlugin() {
  const ownEventTypes = new Map();
  return {
    name: 'bonbon-tags',
    // Before the inheritance step, which runs in the package link phase.
    moduleLinkPhase({ moduleDoc }) {
      for (const decl of moduleDoc.declarations ?? []) {
        const typed = (decl.events ?? []).filter((event) => event.type);
        ownEventTypes.set(decl.name, new Map(typed.map((event) => [event.name, event.type])));
      }
    },
    // Point the manifest at the published output: src/**/*.ts becomes dist/**/*.js.
    packageLinkPhase({ customElementsManifest }) {
      const toDist = (path) =>
        path ? path.replace(/^src\//, 'dist/').replace(/\.ts$/, '.js') : path;
      customElementsManifest.schemaVersion = '2.1.0';
      for (const mod of customElementsManifest.modules ?? []) {
        mod.path = toDist(mod.path);
        for (const exp of mod.exports ?? []) {
          if (exp.declaration?.module) exp.declaration.module = toDist(exp.declaration.module);
        }
        for (const decl of mod.declarations ?? []) {
          if (decl.kind === 'class') decl.module = undefined;
          restoreOwnApi(decl, ownEventTypes.get(decl.name));
        }
      }
    },
    analyzePhase({ ts, node, moduleDoc }) {
      if (!ts.isClassDeclaration(node) || !node.name) return;
      const decl = moduleDoc.declarations?.find((d) => d.name === node.name.getText());
      if (!decl) return;
      const tags = (node.jsDoc ?? []).flatMap((doc) => [...(doc.tags ?? [])]);
      const parsed = parseBonbonTags(tags);
      if (parsed.bonbon) decl.bonbon = parsed.bonbon;
      if (parsed.tagName) {
        decl.tagName = parsed.tagName;
        decl.customElement = true;
        moduleDoc.exports ??= [];
        const already = moduleDoc.exports.some(
          (e) => e.kind === 'custom-element-definition' && e.name === parsed.tagName,
        );
        if (!already) {
          moduleDoc.exports.push({
            kind: 'custom-element-definition',
            name: parsed.tagName,
            declaration: { name: decl.name, module: moduleDoc.path },
          });
        }
      }
    },
  };
}

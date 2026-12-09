import { dark, fonts, light, radius, shadowEdge } from './tokens.js';

const stackDisplay = 'Arial, Helvetica, sans-serif';
const display = `${fonts.display.replaceAll('"', "'")}, ${stackDisplay}`;
const sans = `${fonts.sans.replaceAll('"', "'")}, ${stackDisplay}`;
const mono = `${fonts.mono.replaceAll('"', "'")}, 'Courier New', monospace`;

/** Base rules. Juice inlines these into the elements; nothing here relies on the style block surviving. */
export const baseCss = `
.bb-body { margin: 0; padding: 0; width: 100%; background-color: ${light.bg}; }
.bb-bg { background-color: ${light.bg}; }
.bb-surface { background-color: ${light.surface}; }
.bb-ink { color: ${light.ink}; }
.bb-ink2 { color: ${light['ink-2']}; }
.bb-line { border-color: ${light.line}; }
.bb-onpastel { color: ${light['on-pastel']}; }
.bb-h1 { margin: 0; font-family: ${display}; font-size: 28px; line-height: 32px; font-weight: 700; }
.bb-h2 { margin: 0; font-family: ${display}; font-size: 20px; line-height: 26px; font-weight: 700; }
.bb-p { margin: 0; font-family: ${sans}; font-size: 15px; line-height: 22px; }
.bb-small { margin: 0; font-family: ${sans}; font-size: 14px; line-height: 20px; }
.bb-label { font-family: ${sans}; font-size: 14px; line-height: 20px; font-weight: 700; }
.bb-mono { font-family: ${mono}; font-size: 15px; line-height: 22px; }
.bb-wordmark { font-family: ${display}; font-size: 22px; line-height: 28px; font-weight: 700; letter-spacing: 0; }
.bb-link { text-decoration: underline; }
.bb-card { border-style: solid; border-width: 2px ${shadowEdge}px ${shadowEdge}px 2px; border-radius: ${radius.md}px; }
.bb-btn { display: inline-block; font-family: ${sans}; font-size: 15px; line-height: 20px; font-weight: 700; text-decoration: none; text-align: center; border-style: solid; border-width: 2px ${shadowEdge}px ${shadowEdge}px 2px; border-radius: ${radius.md}px; }
.bb-badge { font-family: ${sans}; font-size: 14px; line-height: 18px; font-weight: 700; border: 2px solid ${light.line}; border-radius: ${radius.pill}px; }
.bb-code { font-family: ${mono}; font-size: 28px; line-height: 36px; font-weight: 700; letter-spacing: 8px; }
.bb-rule { font-size: 1px; line-height: 1px; border-top-style: solid; border-top-width: 2px; }
`;

/** Responsive rules plus dark mode. Kept verbatim in the output (juice does not touch data-embed styles). */
export function embeddedCss(): string {
  const darkRules = (selector: (cls: string) => string, kinds: readonly string[]) =>
    kinds
      .map((kind) => {
        switch (kind) {
          case 'bg':
            return `${selector('.bb-bg')} { background-color: ${dark.bg} !important; }`;
          case 'surface':
            return `${selector('.bb-surface')} { background-color: ${dark.surface} !important; }`;
          case 'ink':
            return `${selector('.bb-ink')} { color: ${dark.ink} !important; }`;
          case 'ink2':
            return `${selector('.bb-ink2')} { color: ${dark['ink-2']} !important; }`;
          default:
            return `${selector('.bb-line')} { border-color: ${dark.line} !important; }`;
        }
      })
      .join('\n');

  return `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
@media (max-width: 600px) {
  .bb-container { width: 100% !important; }
  .bb-pad { padding-left: 16px !important; padding-right: 16px !important; }
  .bb-stack { display: block !important; width: 100% !important; box-sizing: border-box; }
  .bb-stack-gap { padding-right: 0 !important; padding-bottom: 12px !important; }
  .bb-h1 { font-size: 24px !important; line-height: 28px !important; }
  .bb-btn-block { display: block !important; }
}
@media (prefers-color-scheme: dark) {
${darkRules((c) => c, ['bg', 'surface', 'ink', 'ink2', 'line'])}
}
${darkRules((c) => `[data-ogsc] ${c}`, ['ink', 'ink2', 'line'])}
${darkRules((c) => `[data-ogsb] ${c}`, ['bg', 'surface'])}
`;
}

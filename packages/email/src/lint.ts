import { caniemail } from 'caniemail';
import { HtmlValidate, type ConfigData } from 'html-validate';

/** Clients the templates promise to render in. */
export const TARGET_CLIENTS = [
  'gmail.*',
  'outlook.windows',
  'outlook.macos',
  'outlook.outlook-com',
  'outlook.ios',
  'outlook.android',
  'apple-mail.*',
  'yahoo.*',
  'samsung-email.android',
] as const;

/**
 * Features that are progressive enhancement by design (plan 5.3 and 5.4): the layout stays correct
 * without them, so an unsupported client is fine. Anything else caniemail reports as an error fails.
 */
export const ALLOWED_FEATURES: readonly RegExp[] = [
  // Progressive enhancement: the inline design is complete without them.
  /border-radius/i,
  /box-shadow/i,
  /prefers-color-scheme|color-scheme/i,
  /@media|media quer/i,
  /attribute selector/i,
  /<link>/i,
  /@font-face|web fonts?/i,
  // Style block selectors: juice has already inlined every base rule, so clients that drop <style> lose nothing.
  /descendant combinator|class selector/i,
  /<style>/i,
  /<body>/i,
  // Font stacks end in Arial; the generic keyword is only a middle step of the token stack.
  /system-ui/i,
  // Table cell sizing also carries the width/height attributes; nowrap is cosmetic on value cells.
  /height property|white-space/i,
  // Preheader hiding and accessible names degrade to visible text or no name, never to a broken layout.
  /overflow|opacity|display:none|aria-label/i,
];

const config: ConfigData = {
  extends: ['html-validate:recommended'],
  elements: ['html5', { 'v:roundrect': { flow: true }, 'w:anchorlock': {} }],
  rules: {
    // Email markup needs these by design.
    'no-inline-style': 'off',
    'presentation-role-style': 'off',
    'prefer-tbody': 'off',
    'no-deprecated-attr': 'off',
    'attribute-boolean-style': 'off',
    'attribute-empty-style': 'off',
    'no-trailing-whitespace': 'off',
    'require-sri': 'off',
    'void-style': 'off',
    'doctype-style': 'off',
    'long-title': 'off',
    'wcag/h30': 'off',
    'prefer-native-element': 'off',
    'no-redundant-role': 'off',
    'element-permitted-content': 'off',
    'element-required-attributes': 'error',
    'no-missing-references': 'error',
    'valid-id': 'error',
    'wcag/h37': 'error',
    'no-implicit-close': 'off',
    'attr-quotes': 'error',
    'no-dup-attr': 'error',
    'close-order': 'error',
    'unrecognized-char-ref': 'off',
    'no-raw-characters': 'off',
    'attribute-allowed-values': 'off',
    'no-unknown-elements': 'error',
    'input-missing-label': 'error',
    'heading-level': 'error',
    'no-dup-id': 'error',
    'missing-doctype': 'error',
    'script-element': 'error',
    'empty-heading': 'error',
    'empty-title': 'error',
    'text-content': 'off',
    'no-abstract-role': 'error',
    'no-conditional-comment': 'off',
    'unique-landmark': 'off',
  },
};

export interface LintReport {
  htmlValidate: string[];
  caniemail: string[];
}

export async function lintEmail(source: string): Promise<LintReport> {
  const validator = new HtmlValidate(config);
  const report = await validator.validateString(source);
  const htmlValidate = report.results.flatMap((r) =>
    r.messages.map((m) => `${m.ruleId ?? 'error'} ${m.line}:${m.column} ${m.message}`),
  );

  const result = caniemail({ clients: [...TARGET_CLIENTS], html: source });
  const canie: string[] = [];
  for (const [client, issues] of result.issues.errors) {
    for (const issue of issues) {
      if (ALLOWED_FEATURES.some((re) => re.test(issue.title))) continue;
      canie.push(`${client}: ${issue.title} (${issue.support})`);
    }
  }
  return { htmlValidate, caniemail: canie };
}

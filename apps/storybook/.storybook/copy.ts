/** Story copy. */

const copy = {
  'shell.placeholder.title': 'The tokens package is not available yet',
  'shell.placeholder.body':
    'This page reads the @bonbon-ui/tokens package. Content appears here once it is built.',
  'shell.themeLight': 'Light',
  'shell.themeDark': 'Dark',
  'shell.replay': 'Replay',
  'foundations.tokens.title': 'Tokens',
  'foundations.tokens.intro': 'Every visual decision is published as a --bb-* variable.',
  'foundations.colors.title': 'Colors',
  'foundations.colors.intro': 'Pastel fills stay the same in both themes; line and text invert.',
  'foundations.type.title': 'Type',
  'foundations.type.sample': 'Pastel colors, hard borders',
  'foundations.spacing.title': 'Spacing',
  'foundations.radius.title': 'Radius and depth',
  'foundations.radius.rest': 'Rest',
  'foundations.radius.hover': 'Hover',
  'foundations.radius.pressed': 'Pressed',
  'foundations.radius.small': 'Small',
  'foundations.motion.title': 'Motion',
  'foundations.motion.character': 'Character',
  'foundations.motion.press': 'Press',
  'foundations.motion.lift': 'Lift',
  'foundations.motion.pop': 'Pop',
  'tests.toolbar.body': 'Toolbar choices become attributes on the story root.',
} as const;

export type CopyKey = keyof typeof copy;

export const t = (key: CopyKey): string => copy[key];

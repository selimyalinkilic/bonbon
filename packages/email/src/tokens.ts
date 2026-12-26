import emailTokens from '@bonbon-ui/tokens/email.json' with { type: 'json' };

/** Languages with their own copy. A new one needs its texts in `templates/strings.ts`. */
export type Locale = 'en';
export type Accent = 'lilac' | 'mint' | 'peach' | 'sky' | 'butter' | 'pink';
export const ACCENTS: readonly Accent[] = ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'];

export const light = emailTokens.light;
export const dark = emailTokens.dark;
export const space = emailTokens.space;
export const radius = emailTokens.radius;
export const depth = emailTokens.depth;
export const fonts = emailTokens.font;

/** Border width of the bottom/right edge that emulates the hard offset shadow. */
export const shadowEdge = 2 + depth;

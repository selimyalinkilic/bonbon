import { presets } from '../../../../design/presets.json';

/** The choices of the theme builder, the code they give and the address that holds them. */
export interface Theme {
  /** Ready theme; the other choices start with its values. */
  preset: string;
  theme: string;
  accent: string;
  /** Own accent color as `#rrggbb`; it wins over `accent`. */
  own: string;
  radius: string;
  depth: string;
  motion: string;
}

const plain: Theme = {
  preset: 'bonbon',
  theme: 'system',
  accent: 'lilac',
  own: '',
  radius: 'soft',
  depth: 'base',
  motion: 'mechanical',
};
export const ready = [
  { name: 'bonbon', label: 'Bonbon', usage: 'Pastels, dark borders and hard shadows.' },
  ...presets,
];
/** What a ready theme starts with. */
export const defaultsOf = (name: string): Theme => {
  const found = presets.find((one) => one.name === name);
  if (!found) return plain;
  const { accent, radius, depth, motion } = found;
  return { ...plain, preset: name, accent, radius, depth, motion };
};
const allowed: Record<Exclude<keyof Theme, 'own'>, string[]> = {
  preset: ready.map(({ name }) => name),
  theme: ['system', 'light', 'dark'],
  accent: ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'],
  radius: ['square', 'soft', 'round'],
  depth: ['flat', 'low', 'base', 'deep'],
  motion: ['mechanical', 'soft', 'calm'],
};
const keys = Object.keys(allowed) as (keyof typeof allowed)[];

/** Only known words and a color come out of an address; anything else is the default. */
export const fromQuery = (query: string): Theme => {
  const params = new URLSearchParams(query);
  const theme = { ...defaultsOf(params.get('preset') ?? '') };
  for (const key of keys) {
    const value = params.get(key);
    if (value && allowed[key].includes(value)) theme[key] = value;
  }
  const own = params.get('color') ?? '';
  if (/^[\da-f]{6}$/i.test(own)) theme.own = `#${own.toLowerCase()}`;
  return theme;
};

const changed = (theme: Theme) =>
  keys.filter((key) =>
    key === 'preset'
      ? theme.preset !== plain.preset
      : theme[key] !== defaultsOf(theme.preset)[key] && !(key === 'accent' && theme.own),
  );

export const toQuery = (theme: Theme): string => {
  const params = new URLSearchParams(changed(theme).map((key) => [key, theme[key]]));
  if (theme.own) params.set('color', theme.own.slice(1));
  return params.size ? `?${params}` : '';
};

const light = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [low = 0, high = 0] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

/** Text on a color: the dark ink of the theme's pastels or white, whichever reads better. */
export const inkOn = (color: string, preset: string): { color: string; contrast: number } => {
  const ink = presets.find((one) => one.name === preset)?.color['on-pastel'].light ?? '#2b2640';
  const [dark, white] = [contrast(color, ink), contrast(color, '#ffffff')];
  return dark >= white
    ? { color: 'var(--bb-on-pastel)', contrast: dark }
    : { color: 'white', contrast: white };
};

export const codeOf = (theme: Theme): string => {
  const attributes = changed(theme).map((key) => ` data-${key}="${theme[key]}"`);
  const file =
    theme.preset === plain.preset
      ? ''
      : `import '@bonbonui/tokens/presets/${theme.preset}.css';\n\n`;
  const html = `${file}<html${attributes.join('')}>`;
  if (!theme.own) return html;
  return `${html}

<style>
  :root {
    --bb-accent: ${theme.own};
    --bb-on-accent: ${inkOn(theme.own, theme.preset).color};
  }
</style>`;
};

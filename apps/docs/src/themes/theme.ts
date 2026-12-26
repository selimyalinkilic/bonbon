/** The choices of the theme builder, the code they give and the address that holds them. */
export interface Theme {
  theme: string;
  accent: string;
  /** Own accent color as `#rrggbb`; it wins over `accent`. */
  own: string;
  radius: string;
  depth: string;
  motion: string;
}

export const defaults: Theme = {
  theme: 'system',
  accent: 'lilac',
  own: '',
  radius: 'soft',
  depth: 'base',
  motion: 'soft',
};
const allowed: Record<Exclude<keyof Theme, 'own'>, string[]> = {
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
  const theme = { ...defaults };
  for (const key of keys) {
    const value = params.get(key);
    if (value && allowed[key].includes(value)) theme[key] = value;
  }
  const own = params.get('color') ?? '';
  if (/^[\da-f]{6}$/i.test(own)) theme.own = `#${own.toLowerCase()}`;
  return theme;
};

const changed = (theme: Theme) =>
  keys.filter((key) => theme[key] !== defaults[key] && !(key === 'accent' && theme.own));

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

/** Text on a color: the dark ink of the pastels or white, whichever reads better. */
export const inkOn = (color: string): { color: string; contrast: number } => {
  const [dark, white] = [contrast(color, '#2b2640'), contrast(color, '#ffffff')];
  return dark >= white
    ? { color: 'var(--bb-on-pastel)', contrast: dark }
    : { color: 'white', contrast: white };
};

export const codeOf = (theme: Theme): string => {
  const attributes = changed(theme).map((key) => ` data-${key}="${theme[key]}"`);
  const html = `<html${attributes.join('')}>`;
  if (!theme.own) return html;
  return `${html}

<style>
  :root {
    --bb-accent: ${theme.own};
    --bb-on-accent: ${inkOn(theme.own).color};
  }
</style>`;
};

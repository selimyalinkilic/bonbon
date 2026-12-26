/** Hue 0 to 360, saturation and value 0 to 1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** `#cdb4ff` from what people type: with or without `#`, three digits, `rgb(205, 180, 255)`. */
export function asHex(text: string): string {
  const typed = text.trim().toLowerCase();
  const short = /^#?([\da-f])([\da-f])([\da-f])$/.exec(typed);
  if (short)
    return `#${short
      .slice(1)
      .map((digit) => digit + digit)
      .join('')}`;
  const long = /^#?([\da-f]{6})$/.exec(typed);
  if (long) return `#${long[1]}`;
  const rgb = /^rgb\(?\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/.exec(typed);
  const parts = rgb?.slice(1).map(Number) ?? [];
  if (parts.length !== 3 || parts.some((part) => part > 255)) return '';
  return `#${parts.map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

export function toHsv(hex: string): Hsv {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const c = v - Math.min(r, g, b);
  let h = 0;
  if (c > 0) {
    if (v === r) h = ((g - b) / c + 6) % 6;
    else if (v === g) h = (b - r) / c + 2;
    else h = (r - g) / c + 4;
  }
  return { h: h * 60, s: v === 0 ? 0 : c / v, v };
}

export function toHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

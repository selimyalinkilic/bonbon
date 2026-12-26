/** `#` is a digit, `A` a letter, `*` either; everything else in a mask is written as it is. */
const TOKENS: Readonly<Record<string, RegExp>> = {
  '#': /\d/,
  A: /\p{L}/u,
  '*': /[\p{L}\d]/u,
};

/** How many characters a mask takes. */
export const maskLength = (mask: string): number =>
  [...mask].filter((char) => char in TOKENS).length;

/** Write `raw` into the mask. Signs after the last character are left out, so it can be deleted. */
export function applyMask(raw: string, mask: string): string {
  let out = '';
  let signs = '';
  let i = 0;
  for (const char of mask) {
    if (i >= raw.length) break;
    if (char in TOKENS) {
      out += signs + raw[i++]!;
      signs = '';
    } else signs += char;
  }
  return out;
}

/** The characters of `text` that fit the mask, without its signs. */
export function readMask(text: string, mask: string): string {
  // Digits and letters of the mask itself count as its signs only in text that starts like it.
  const whole = text !== '' && text[0] === mask[0] && !(mask[0]! in TOKENS);
  let raw = '';
  let i = 0;
  for (const char of mask) {
    const token = TOKENS[char];
    if (!token) {
      if (text[i] === char && (whole || !/[\p{L}\d]/u.test(char))) i++;
      continue;
    }
    while (i < text.length && !token.test(text[i]!)) i++;
    if (i >= text.length) break;
    raw += text[i++]!;
  }
  return raw;
}

/**
 * Take what the user did to a masked native input: gives the new raw text, writes it back in the
 * mask and keeps the caret behind the same character.
 */
export function editMask(
  input: HTMLInputElement,
  event: Event,
  before: string,
  clean: (text: string) => string,
  show: (raw: string) => string,
): string {
  const caret = input.selectionStart ?? input.value.length;
  let kept = clean(input.value.slice(0, caret)).length;
  let raw = clean(input.value);
  // Backspace on a sign of the mask means the character before it.
  if ((event as InputEvent).inputType === 'deleteContentBackward' && raw === before && kept > 0) {
    raw = raw.slice(0, kept - 1) + raw.slice(kept);
    kept--;
  }
  const text = show(raw);
  if (caret >= input.value.length) kept = raw.length;
  let at = 0;
  // The shortest beginning that holds as many characters as before the caret.
  while (at < text.length && clean(text.slice(0, at)).length < Math.min(kept, raw.length)) at++;
  input.value = text;
  input.setSelectionRange(at, at);
  return raw;
}

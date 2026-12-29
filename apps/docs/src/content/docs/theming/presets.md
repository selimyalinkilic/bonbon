---
title: 'Ready themes'
description: 'Mono, Forest, Ocean, Sunset and Neon: other colors, corners, shadows and fonts for the same components.'
---

A ready theme changes the colors, the corners, the shadow, the motion and some fonts together. The components stay the same. Each theme has a light and a dark side.

| Theme    | Look                                                                    |
| -------- | ----------------------------------------------------------------------- |
| `bonbon` | The default: pastels, dark borders and hard shadows                     |
| `mono`   | Black and white, square corners, calm motion                            |
| `forest` | Green and cream, headings with serifs, a soft shadow                    |
| `ocean`  | Navy and turquoise, the font of the system                              |
| `sunset` | Coral and orange, round corners, a deep shadow                          |
| `neon`   | Loud colors, monospaced headings; the shadow has the accent in the dark |

Try them on whole pages in the [theme builder](/themes/).

## Use one

Load its stylesheet beside the others and name it on the page:

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/presets/ocean.css';
```

```html
<html data-preset="ocean"></html>
```

`@bonbonui/tokens/presets.css` holds all of them, for a page where people choose. `bonbon` needs no file.

## Change it

The other attributes work on top of a theme and win over it:

```html
<html data-preset="ocean" data-accent="peach" data-radius="round"></html>
```

So do your own values:

```css
[data-preset='ocean'] {
  --bb-surface: light-dark(#fafdff, #10203f);
}
```

The accent names stay the same in every theme, and so does what they stand for: `mint` is good, `pink` is wrong, `butter` warns and `sky` informs. Only their shade changes.

## A part of a page

`data-preset` works on any element. Inside, everything starts from the theme that is named there; nothing comes in from the theme around it.

```html
<section data-preset="forest">...</section>
```

Put a background on that element yourself, for example `background: var(--bb-bg); color: var(--bb-ink)`.

## Fonts

The themes use fonts that computers have already, so nothing more is downloaded. `neon` uses JetBrains Mono when [your page loads it](/theming/#fonts).

## Contrast

Text reaches at least 4.5:1 in every theme, light and dark. The build checks it.

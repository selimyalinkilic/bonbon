# @bonbonui/tokens

[![npm version](https://img.shields.io/npm/v/@bonbonui/tokens?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/tokens) [![MIT license](https://img.shields.io/npm/l/@bonbonui/tokens?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Design tokens for [bonbonUI](https://www.npmjs.com/package/bonbonui): CSS variables, themes and TypeScript types. Colors use `light-dark()`, so dark mode follows the system unless you set `data-theme`.

## Install

```sh
npm install @bonbonui/tokens
```

## Outputs

| File                           | Content                                                                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`                   | `--bb-*` custom properties on `:root, :host`. Colors use `light-dark()`.                                                                |
| `themes.css`                   | `color-scheme` and `data-theme`, `data-accent`, `data-motion`, `data-radius`, `data-depth`, reduced motion, shadows rebuilt from depth. |
| `presets.css`, `presets/*.css` | Ready themes for `data-preset`: `mono`, `forest`, `ocean`, `sunset`, `neon`.                                                            |
| `undefined.css`                | `:not(:defined)` size placeholders for `bb-*` tags.                                                                                     |
| `index.js`, `index.d.ts`       | Typed `tokens` object, `Accent`, `MotionCharacter`, `ThemeName`, `ColorToken`, `TokenName`, `cssVar()`.                                 |
| `email.json`                   | Flat light/dark hex values and pixel values for the email package.                                                                      |
| `tailwind.css`                 | Optional Tailwind v4 `@theme inline` mapping.                                                                                           |
| `fonts.css`                    | Optional `@fontsource` imports (install the packages in your app).                                                                      |
| `tokens.md`                    | Generated token table.                                                                                                                  |

## Use

```html
<link rel="stylesheet" href="@bonbonui/tokens/tokens.css" />
<link rel="stylesheet" href="@bonbonui/tokens/themes.css" />
<div data-theme="dark" data-accent="mint" data-motion="soft">...</div>
```

A ready theme is one more stylesheet and one attribute:

```html
<link rel="stylesheet" href="@bonbonui/tokens/presets/ocean.css" />
<html data-preset="ocean"></html>
```

[See all themes](https://bonbonui.dev/themes/)

```ts
import { tokens, cssVar, type Accent } from '@bonbonui/tokens';
```

`data-theme` works on any ancestor and flips only its subtree. Without it the OS decides. `data-motion="reduced"` is also applied by `prefers-reduced-motion`.

## Known limits

- In dark mode `line` (light ink) against a pastel fill is below 3:1 by design, because pastels are identical in both themes. The outer edge of a component is still covered by `line` against `bg` and `surface`.
- If `tokens.css` or `themes.css` is adopted inside shadow roots, `:host` re-declares the token defaults there. Prefer loading them once in the document.

## Links

- [Documentation](https://bonbonui.dev/theming/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/icons`](https://www.npmjs.com/package/@bonbonui/icons)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/tokens/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

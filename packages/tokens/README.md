# @bonbon-ui/tokens

Design tokens for [Bonbon](https://www.npmjs.com/package/bonbon-ui): CSS variables, themes and TypeScript types. Colors use `light-dark()`, so dark mode follows the system unless you set `data-theme`.

## Install

```sh
npm install @bonbon-ui/tokens
```

## Outputs

| File                     | Content                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`             | `--bb-*` custom properties on `:root, :host`. Colors use `light-dark()`.                                                                |
| `themes.css`             | `color-scheme` and `data-theme`, `data-accent`, `data-motion`, `data-radius`, `data-depth`, reduced motion, shadows rebuilt from depth. |
| `undefined.css`          | `:not(:defined)` size placeholders for `bb-*` tags (edit `scripts/tags.ts`).                                                            |
| `index.js`, `index.d.ts` | Typed `tokens` object, `Accent`, `MotionCharacter`, `ThemeName`, `ColorToken`, `TokenName`, `cssVar()`.                                 |
| `email.json`             | Flat light/dark hex values and pixel values for the email package.                                                                      |
| `tailwind.css`           | Optional Tailwind v4 `@theme inline` mapping.                                                                                           |
| `fonts.css`              | Optional `@fontsource` imports (install the packages in your app).                                                                      |
| `tokens.md`              | Generated token table.                                                                                                                  |

## Use

```html
<link rel="stylesheet" href="@bonbon-ui/tokens/tokens.css" />
<link rel="stylesheet" href="@bonbon-ui/tokens/themes.css" />
<div data-theme="dark" data-accent="mint" data-motion="soft">...</div>
```

```ts
import { tokens, cssVar, type Accent } from '@bonbon-ui/tokens';
```

`data-theme` works on any ancestor and flips only its subtree. Without it the OS decides. `data-motion="reduced"` is also applied by `prefers-reduced-motion`.

## Development

`design/tokens.json` in the repository is the single source of truth; `pnpm -F @bonbon-ui/tokens build` turns it into `dist/`.

- `build`: validates `tokens.json` against `schema/tokens.schema.json` (unknown or missing keys fail) and writes `dist/`. Set `BONBON_TOKENS_FILE` to build another file.
- `contrast`: checks every documented pairing in both themes and prints the table. Exits 1 on a failure. Pairs marked WARN are advisory (see below).
- `test`, `typecheck`.

Open `demo.html` after building to see the tokens in use, including nested themes.

## Known limits

- In dark mode `line` (light ink) against a pastel fill is below 3:1 by design, because pastels are identical in both themes. The script reports it as WARN. The outer edge of a component is still covered by `line` against `bg` and `surface`.
- If `tokens.css` or `themes.css` is adopted inside shadow roots, `:host` re-declares the token defaults there. Prefer loading them once in the document.

## Links

- [Documentation](https://bonbon.sylab.dev/theming/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

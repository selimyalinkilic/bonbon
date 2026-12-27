# Bonbon

Web Components with pastel fills, 2px dark borders, hard offset shadows that press down and spring motion. One set of elements for plain HTML, React, Vue, Svelte, Angular and Solid.

[Documentation](https://bonbon.sylab.dev) · [Themes](https://bonbon.sylab.dev/themes/)

- 78 components: buttons, form controls, dialog, drawer, menu, popover, toast, select, tabs and more
- [Blocks](https://bonbon.sylab.dev/blocks/) and [whole pages](https://bonbon.sylab.dev/templates/) to copy: landing page, store, admin panel
- Dark mode, six accents, three motion characters
- Tested against WCAG 2.2 AA rules with axe; keyboard, right-to-left, reduced motion and forced colors are covered by tests
- Server rendering with Declarative Shadow DOM, and strict Content Security Policy support
- Email templates in the same style

## Quick start

```sh
npm install bonbon-ui @bonbon-ui/tokens
```

```js
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';

import 'bonbon-ui/button';
```

```html
<bb-button>Save</bb-button>
```

## Packages

| Package                                                                                                                                                     | What it is                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [`bonbon-ui`](packages/core)                                                                                                                                | The elements                                                         |
| [`@bonbon-ui/tokens`](packages/tokens)                                                                                                                      | CSS variables and themes                                             |
| [`@bonbon-ui/icons`](packages/icons)                                                                                                                        | Line icons                                                           |
| [`react`](packages/react), [`vue`](packages/vue), [`svelte`](packages/svelte), [`angular`](packages/angular), [`solid`](packages/solid) under `@bonbon-ui/` | Typed framework packages                                             |
| [`@bonbon-ui/email`](packages/email)                                                                                                                        | Email components, templates and a renderer                           |
| [`@bonbon-ui/editor`](packages/editor)                                                                                                                      | Rich text editor and viewer; JSON content, no raw HTML               |
| [`@bonbon-ui/video`](packages/video)                                                                                                                        | Video player around your own video element                           |
| [`@bonbon-ui/cropper`](packages/cropper)                                                                                                                    | Cuts out a part of a picture: drag, zoom, turn, flip                 |
| [`@bonbon-ui/charts`](packages/charts)                                                                                                                      | Bar, line, donut and spark charts                                    |
| [`@bonbon-ui/lightbox`](packages/lightbox)                                                                                                                  | Pictures and videos large over the page: slideshow, zoom, thumbnails |
| [`@bonbon-ui/testing`](packages/testing)                                                                                                                    | Playwright helpers                                                   |
| [`@bonbon-ui/cli`](packages/cli)                                                                                                                            | Setup, eject, theme and doctor                                       |

Bonbon is in `0.x`: a minor version may contain breaking changes.

## Development

Requires Node 24 and pnpm 12.

```sh
pnpm install
pnpm build && pnpm lint && pnpm typecheck && pnpm test
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the workflow and conventions.

## License

MIT, see [`LICENSE`](LICENSE).

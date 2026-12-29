<p align="center">
  <a href="https://bonbonui.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/bonbon-dark.png" />
      <img src="assets/bonbon-light.png" alt="bonbonUI components: switches, a calendar, a slider, buttons, an alert and chat bubbles" width="920" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/bonbonui"><img src="https://img.shields.io/npm/v/bonbonui?color=cbb5ff&labelColor=2b2640" alt="npm version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/bonbonui?color=aeebcf&labelColor=2b2640" alt="MIT license" /></a>
</p>

<p align="center">
  <a href="https://bonbonui.dev"><b>Documentation</b></a> ·
  <a href="https://bonbonui.dev/components/">Components</a> ·
  <a href="https://bonbonui.dev/blocks/">Blocks</a> ·
  <a href="https://bonbonui.dev/templates/">Templates</a> ·
  <a href="https://bonbonui.dev/themes/">Themes</a>
</p>

# bonbonUI

bonbonUI is a library of 79 accessible Web Components with pastel fills, dark borders and hard shadows that press down. The same elements work in plain HTML, React, Vue, Svelte, Angular and Solid.

- **Looks after both themes.** Dark mode, six accents and three motion characters come from CSS variables.
- **Made for everybody.** Checked against WCAG 2.2 AA rules with axe; keyboard, right-to-left, reduced motion and forced colors are tested. What is still open is in the [conformance report](https://bonbonui.dev/accessibility/).
- **Renders on the server.** Declarative Shadow DOM, and it works with a strict Content Security Policy.
- **Gives you a start.** 35 blocks with code for every framework, and nine whole pages to copy.

## Quick start

A new project, with a template and your framework:

```sh
npm create @bonbonui
```

In a project you have:

```sh
npm install bonbonui @bonbonui/tokens
```

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/undefined.css';

import 'bonbonui/button';
```

```html
<bb-button>Save</bb-button>
```

> [!NOTE]
> bonbonUI is in `0.x`: a minor version may contain breaking changes.

Guides for [React](https://bonbonui.dev/getting-started/react/), [Vue](https://bonbonui.dev/getting-started/vue/), [Svelte](https://bonbonui.dev/getting-started/svelte/), [Angular](https://bonbonui.dev/getting-started/angular/) and [Solid](https://bonbonui.dev/getting-started/solid/).

## Templates

| [Landing](https://bonbonui.dev/templates/landing/)               | [Store](https://bonbonui.dev/templates/store/)                     | [Project](https://bonbonui.dev/templates/project/)              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| ![Landing page of a coffee roaster](assets/template-landing.png) | ![Store with filters and product cards](assets/template-store.png) | ![Project board with four columns](assets/template-project.png) |

## Larger elements

Packages of their own, so apps without them do not load them.

| [Editor](https://bonbonui.dev/editor/)                                  | [Charts](https://bonbonui.dev/charts/)                                         |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![Rich text editor with its toolbar](apps/docs/public/share/editor.png) | ![Bar, line and donut charts](apps/docs/public/share/charts.png)               |
| [**Form builder**](https://bonbonui.dev/form-builder/)                  | [**Annotate**](https://bonbonui.dev/annotate/)                                 |
| ![A form in the form builder](apps/docs/public/share/form-builder.png)  | ![A screenshot with an arrow and numbers](apps/docs/public/share/annotate.png) |

## Packages

**Core**

| Package                               | What it is               |
| ------------------------------------- | ------------------------ |
| [`bonbonui`](packages/core)           | The elements             |
| [`@bonbonui/tokens`](packages/tokens) | CSS variables and themes |
| [`@bonbonui/icons`](packages/icons)   | Line icons               |

**Frameworks**, with types: [`@bonbonui/react`](packages/react), [`@bonbonui/vue`](packages/vue), [`@bonbonui/svelte`](packages/svelte), [`@bonbonui/angular`](packages/angular), [`@bonbonui/solid`](packages/solid)

**Add when you need it**

| Package                                           | What it is                                             |
| ------------------------------------------------- | ------------------------------------------------------ |
| [`@bonbonui/editor`](packages/editor)             | Rich text editor and viewer; JSON content, no raw HTML |
| [`@bonbonui/charts`](packages/charts)             | Bar, line, donut and spark charts                      |
| [`@bonbonui/lightbox`](packages/lightbox)         | Pictures and videos large over the page                |
| [`@bonbonui/video`](packages/video)               | Video player around your own video element             |
| [`@bonbonui/cropper`](packages/cropper)           | Cuts out a part of a picture                           |
| [`@bonbonui/annotate`](packages/annotate)         | Arrows, text and hidden parts on a picture             |
| [`@bonbonui/hotspots`](packages/hotspots)         | Points on a picture that open a small box              |
| [`@bonbonui/form-builder`](packages/form-builder) | People build a form; you show it and check the answers |
| [`@bonbonui/email`](packages/email)               | Email components, templates and a renderer             |

**Tools**: [`@bonbonui/testing`](packages/testing) (Playwright helpers), [`@bonbonui/create`](packages/create) (new projects and blocks), [`@bonbonui/cli`](packages/cli) (setup, eject, theme and doctor)

## Development

Requires Node 24 and pnpm 12.

```sh
pnpm install
pnpm build
pnpm test
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the workflow and conventions.

## License

[MIT](LICENSE)

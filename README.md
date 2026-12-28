<p align="center">
  <a href="https://bonbon.sylab.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/bonbon-dark.png" />
      <img src="assets/bonbon-light.png" alt="Bonbon components: switches, a calendar, a slider, buttons, an alert and chat bubbles" width="920" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://bonbon.sylab.dev"><b>Documentation</b></a> ·
  <a href="https://bonbon.sylab.dev/components/">Components</a> ·
  <a href="https://bonbon.sylab.dev/blocks/">Blocks</a> ·
  <a href="https://bonbon.sylab.dev/templates/">Templates</a> ·
  <a href="https://bonbon.sylab.dev/themes/">Themes</a>
</p>

Bonbon is a library of 79 Web Components with pastel fills, dark borders and hard shadows that press down. The same elements work in plain HTML, React, Vue, Svelte, Angular and Solid.

- **Looks after both themes.** Dark mode, six accents and three motion characters come from CSS variables.
- **Made for everybody.** Checked against WCAG 2.2 AA rules with axe; keyboard, right-to-left, reduced motion and forced colors are tested.
- **Renders on the server.** Declarative Shadow DOM, and it works with a strict Content Security Policy.
- **Gives you a start.** 35 blocks with code for every framework, and nine whole pages to copy.

## Quick start

A new project, with a template and your framework:

```sh
npm create @bonbon-ui
```

In a project you have:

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

> [!NOTE]
> The first release is not on npm yet. Bonbon is in `0.x`: a minor version may contain breaking changes.

Guides for [React](https://bonbon.sylab.dev/getting-started/react/), [Vue](https://bonbon.sylab.dev/getting-started/vue/), [Svelte](https://bonbon.sylab.dev/getting-started/svelte/), [Angular](https://bonbon.sylab.dev/getting-started/angular/) and [Solid](https://bonbon.sylab.dev/getting-started/solid/).

## Templates

| [Landing](https://bonbon.sylab.dev/templates/landing/)           | [Store](https://bonbon.sylab.dev/templates/store/)                 | [Project](https://bonbon.sylab.dev/templates/project/)          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| ![Landing page of a coffee roaster](assets/template-landing.png) | ![Store with filters and product cards](assets/template-store.png) | ![Project board with four columns](assets/template-project.png) |

## Packages

**Core**

| Package                                | What it is               |
| -------------------------------------- | ------------------------ |
| [`bonbon-ui`](packages/core)           | The elements             |
| [`@bonbon-ui/tokens`](packages/tokens) | CSS variables and themes |
| [`@bonbon-ui/icons`](packages/icons)   | Line icons               |

**Frameworks**, with types: [`@bonbon-ui/react`](packages/react), [`@bonbon-ui/vue`](packages/vue), [`@bonbon-ui/svelte`](packages/svelte), [`@bonbon-ui/angular`](packages/angular), [`@bonbon-ui/solid`](packages/solid)

**Add when you need it**

| Package                                            | What it is                                             |
| -------------------------------------------------- | ------------------------------------------------------ |
| [`@bonbon-ui/editor`](packages/editor)             | Rich text editor and viewer; JSON content, no raw HTML |
| [`@bonbon-ui/charts`](packages/charts)             | Bar, line, donut and spark charts                      |
| [`@bonbon-ui/lightbox`](packages/lightbox)         | Pictures and videos large over the page                |
| [`@bonbon-ui/video`](packages/video)               | Video player around your own video element             |
| [`@bonbon-ui/cropper`](packages/cropper)           | Cuts out a part of a picture                           |
| [`@bonbon-ui/annotate`](packages/annotate)         | Arrows, text and hidden parts on a picture             |
| [`@bonbon-ui/hotspots`](packages/hotspots)         | Points on a picture that open a small box              |
| [`@bonbon-ui/form-builder`](packages/form-builder) | People build a form; you show it and check the answers |
| [`@bonbon-ui/email`](packages/email)               | Email components, templates and a renderer             |

**Tools**: [`@bonbon-ui/testing`](packages/testing) (Playwright helpers), [`@bonbon-ui/create`](packages/create) (new projects and blocks), [`@bonbon-ui/cli`](packages/cli) (setup, eject, theme and doctor)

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

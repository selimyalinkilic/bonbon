# bonbonui

[![npm version](https://img.shields.io/npm/v/bonbonui?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/bonbonui) [![MIT license](https://img.shields.io/npm/l/bonbonui?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

79 accessible Web Components with pastel fills, dark borders and hard shadows that press down. The same elements work in plain HTML, React, Vue, Svelte, Angular and Solid. Dark mode, reduced motion, right-to-left, forced colors and server rendering are built in.

<a href="https://bonbonui.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-dark.png" />
    <img src="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-light.png" alt="bonbonUI components: switches, a calendar, a slider, buttons, an alert and chat bubbles" width="920" />
  </picture>
</a>

## Install

```sh
npm install bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/undefined.css';

import 'bonbonui/button';
import 'bonbonui/switch';
```

```html
<bb-switch checked>Notifications</bb-switch> <bb-button>Save</bb-button>
```

Each import registers its tag, so import only what you render. `import 'bonbonui'` registers everything, and `bonbonui/cdn` is a single file for pages without a bundler.

A new project with a template: `npm create @bonbonui`.

## With a framework

Typed components for [React](https://bonbonui.dev/getting-started/react/) (`@bonbonui/react`), [Vue](https://bonbonui.dev/getting-started/vue/) (`@bonbonui/vue`), [Svelte](https://bonbonui.dev/getting-started/svelte/) (`@bonbonui/svelte`), [Angular](https://bonbonui.dev/getting-started/angular/) (`@bonbonui/angular`) and [Solid](https://bonbonui.dev/getting-started/solid/) (`@bonbonui/solid`).

## Components

- **Actions**: [Button](https://bonbonui.dev/components/button/), [Copy button](https://bonbonui.dev/components/copy-button/), [Download button](https://bonbonui.dev/components/download-button/), [Toolbar](https://bonbonui.dev/components/toolbar/), [Toggle group](https://bonbonui.dev/components/toggle-group/), [Menu](https://bonbonui.dev/components/menu/), [Context menu](https://bonbonui.dev/components/context-menu/), [Command](https://bonbonui.dev/components/command/), [Theme toggle](https://bonbonui.dev/components/theme-toggle/)
- **Text inputs**: [Input](https://bonbonui.dev/components/input/), [Textarea](https://bonbonui.dev/components/textarea/), [Number field](https://bonbonui.dev/components/number-field/), [Masked input](https://bonbonui.dev/components/masked-input/), [Password input](https://bonbonui.dev/components/password-input/), [Pin input](https://bonbonui.dev/components/pin-input/), [Phone input](https://bonbonui.dev/components/phone-input/), [Tag input](https://bonbonui.dev/components/tag-input/), [Field group](https://bonbonui.dev/components/field-group/)
- **Selection**: [Select](https://bonbonui.dev/components/select/), [Combobox](https://bonbonui.dev/components/combobox/), [Country select](https://bonbonui.dev/components/country-select/), [Checkbox](https://bonbonui.dev/components/checkbox/), [Radio group](https://bonbonui.dev/components/radio-group/), [Switch](https://bonbonui.dev/components/switch/), [Segmented](https://bonbonui.dev/components/segmented/), [Slider](https://bonbonui.dev/components/slider/), [Range slider](https://bonbonui.dev/components/range-slider/), [Rating](https://bonbonui.dev/components/rating/)
- **Pickers**: [Calendar](https://bonbonui.dev/components/calendar/), [Date picker](https://bonbonui.dev/components/date-picker/), [Time picker](https://bonbonui.dev/components/time-picker/), [Color picker](https://bonbonui.dev/components/color-picker/), [File drop](https://bonbonui.dev/components/file-drop/), [Signature](https://bonbonui.dev/components/signature/)
- **Navigation**: [Navbar](https://bonbonui.dev/components/navbar/), [Sidebar](https://bonbonui.dev/components/sidebar/), [Tabs](https://bonbonui.dev/components/tabs/), [Breadcrumbs](https://bonbonui.dev/components/breadcrumbs/), [Pagination](https://bonbonui.dev/components/pagination/), [Stepper](https://bonbonui.dev/components/stepper/), [Scrollspy](https://bonbonui.dev/components/scrollspy/), [Footer](https://bonbonui.dev/components/footer/)
- **Overlays**: [Dialog](https://bonbonui.dev/components/dialog/), [Drawer](https://bonbonui.dev/components/drawer/), [Popover](https://bonbonui.dev/components/popover/), [Hover card](https://bonbonui.dev/components/hover-card/), [Tooltip](https://bonbonui.dev/components/tooltip/), [Tour](https://bonbonui.dev/components/tour/)
- **Feedback**: [Alert](https://bonbonui.dev/components/alert/), [Toast](https://bonbonui.dev/components/toast/), [Progress](https://bonbonui.dev/components/progress/), [Skeleton](https://bonbonui.dev/components/skeleton/), [Loading dots](https://bonbonui.dev/components/loading-dots/), [Empty state](https://bonbonui.dev/components/empty-state/)
- **Content**: [Card](https://bonbonui.dev/components/card/), [List](https://bonbonui.dev/components/list/), [Table](https://bonbonui.dev/components/table/), [Stat](https://bonbonui.dev/components/stat/), [Timeline](https://bonbonui.dev/components/timeline/), [Chat bubble](https://bonbonui.dev/components/chat-bubble/), [Tree](https://bonbonui.dev/components/tree/), [Sortable](https://bonbonui.dev/components/sortable/), [Board](https://bonbonui.dev/components/board/), [Accordion](https://bonbonui.dev/components/accordion/), [Carousel](https://bonbonui.dev/components/carousel/), [Audio](https://bonbonui.dev/components/audio/), [Countdown](https://bonbonui.dev/components/countdown/), [Qr code](https://bonbonui.dev/components/qr-code/), [Code](https://bonbonui.dev/components/code/), [Compare](https://bonbonui.dev/components/compare/), [Avatar](https://bonbonui.dev/components/avatar/), [Avatar group](https://bonbonui.dev/components/avatar-group/), [Badge](https://bonbonui.dev/components/badge/), [Indicator](https://bonbonui.dev/components/indicator/), [Chip](https://bonbonui.dev/components/chip/), [Kbd](https://bonbonui.dev/components/kbd/), [Icon](https://bonbonui.dev/components/icon/), [Divider](https://bonbonui.dev/components/divider/)
- **Fun**: [Celebrate](https://bonbonui.dev/components/celebrate/), [Sticker](https://bonbonui.dev/components/sticker/), [Marquee](https://bonbonui.dev/components/marquee/)

Larger ones are packages of their own: [Rich text editor](https://www.npmjs.com/package/@bonbonui/editor), [Charts](https://www.npmjs.com/package/@bonbonui/charts), [Lightbox](https://www.npmjs.com/package/@bonbonui/lightbox), [Video](https://www.npmjs.com/package/@bonbonui/video), [Cropper](https://www.npmjs.com/package/@bonbonui/cropper), [Annotate](https://www.npmjs.com/package/@bonbonui/annotate), [Hotspots](https://www.npmjs.com/package/@bonbonui/hotspots), [Form builder](https://www.npmjs.com/package/@bonbonui/form-builder).

## Also in the package

| Import                          | What it is                                            |
| ------------------------------- | ----------------------------------------------------- |
| `bonbonui/ssr`                  | `renderToString` with Declarative Shadow DOM          |
| `bonbonui/ssr/hydrate-support`  | Load it before any component on server-rendered pages |
| `bonbonui/ssr/csp`              | Hash sources for a strict Content Security Policy     |
| `bonbonui/motion`               | Motion primitives and helpers                         |
| `bonbonui/theme-init`           | Snippet that avoids a flash of the wrong theme        |
| `bonbonui/custom-elements.json` | Custom Elements Manifest                              |
| `skills/bonbonui`               | A skill that teaches coding agents to use the library |

## Links

- [Documentation](https://bonbonui.dev/)
- Related packages: [`@bonbonui/tokens`](https://www.npmjs.com/package/@bonbonui/tokens), [`@bonbonui/icons`](https://www.npmjs.com/package/@bonbonui/icons), [`@bonbonui/create`](https://www.npmjs.com/package/@bonbonui/create), [`@bonbonui/testing`](https://www.npmjs.com/package/@bonbonui/testing), [`@bonbonui/email`](https://www.npmjs.com/package/@bonbonui/email)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/core/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

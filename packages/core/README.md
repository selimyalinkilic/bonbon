# bonbon-ui

Framework-agnostic Web Components with pastel fills, 2px dark borders, hard offset shadows that press down and spring motion. Dark mode, reduced motion, right-to-left, forced colors and server rendering are built in.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens
```

## Use

```js
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';

import 'bonbon-ui/button';
import 'bonbon-ui/switch';
```

```html
<bb-switch checked>Notifications</bb-switch> <bb-button>Save</bb-button>
```

Each import registers its tag, so import only what you render. `import 'bonbon-ui'` registers everything, and `bonbon-ui/cdn` is a single file for pages without a bundler.

## Elements

`bb-accordion`, `bb-alert`, `bb-audio`, `bb-avatar`, `bb-badge`, `bb-board`, `bb-breadcrumbs`, `bb-button`, `bb-calendar`, `bb-card`, `bb-carousel`, `bb-celebrate`, `bb-chat-bubble`, `bb-checkbox`, `bb-chip`, `bb-code`, `bb-color-picker`, `bb-combobox`, `bb-command`, `bb-compare`, `bb-context-menu`, `bb-copy-button`, `bb-countdown`, `bb-country-select`, `bb-date-picker`, `bb-dialog`, `bb-divider`, `bb-download-button`, `bb-drawer`, `bb-empty-state`, `bb-field-group`, `bb-file-drop`, `bb-footer`, `bb-hover-card`, `bb-icon`, `bb-indicator`, `bb-input`, `bb-kbd`, `bb-list`, `bb-loading-dots`, `bb-marquee`, `bb-masked-input`, `bb-menu`, `bb-navbar`, `bb-number-field`, `bb-pagination`, `bb-password-input`, `bb-phone-input`, `bb-pin-input`, `bb-popover`, `bb-progress`, `bb-qr-code`, `bb-radio-group`, `bb-range-slider`, `bb-rating`, `bb-scrollspy`, `bb-segmented`, `bb-select`, `bb-sidebar`, `bb-signature`, `bb-skeleton`, `bb-slider`, `bb-sortable`, `bb-stat`, `bb-stepper`, `bb-sticker`, `bb-switch`, `bb-table`, `bb-tabs`, `bb-tag-input`, `bb-textarea`, `bb-theme-toggle`, `bb-time-picker`, `bb-timeline`, `bb-toast`, `bb-toolbar`, `bb-tooltip`, `bb-tour`, `bb-tree`

## Also in the package

| Import                           | What it is                                            |
| -------------------------------- | ----------------------------------------------------- |
| `bonbon-ui/ssr`                  | `renderToString` with Declarative Shadow DOM          |
| `bonbon-ui/ssr/hydrate-support`  | Load it before any component on server-rendered pages |
| `bonbon-ui/ssr/csp`              | Hash sources for a strict Content Security Policy     |
| `bonbon-ui/motion`               | Motion primitives and helpers                         |
| `bonbon-ui/theme-init`           | Snippet that avoids a flash of the wrong theme        |
| `bonbon-ui/custom-elements.json` | Custom Elements Manifest                              |
| `skills/bonbon-ui`               | A skill that teaches coding agents to use the library |

Typed wrappers: `@bonbon-ui/react`, `@bonbon-ui/vue`, `@bonbon-ui/svelte`, `@bonbon-ui/angular`, `@bonbon-ui/solid`.

## Links

- [Documentation](https://bonbon.sylab.dev/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

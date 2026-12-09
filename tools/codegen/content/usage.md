## Install and load

```bash
npm install bonbon-ui @bonbon-ui/tokens
```

```js
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import 'bonbon-ui/button'; // registers <bb-button>; import only what you use
```

Framework wrappers (`@bonbon-ui/react`, `@bonbon-ui/vue`, `@bonbon-ui/svelte`, `@bonbon-ui/angular`, `@bonbon-ui/solid`) add typed props, events and slots over the same elements.

## Theming

- Colors are `light-dark()` tokens named `--bb-<token>`. The page follows the OS by default.
- `data-theme="light|dark|system"` on any ancestor forces a theme for that subtree.
- `data-accent="lilac|mint|peach|sky|butter|pink"` sets `--bb-accent`. Meaning: lilac default, mint positive, sky info, butter warning, pink error.
- `data-motion="soft|calm|reduced"` picks the motion character (none means mechanical). `prefers-reduced-motion` maps to reduced.
- `data-radius="square|soft|round"` and `data-depth="flat|low|base|deep"` tune shape and shadow depth.
- Anti-flash for a stored theme: inline `themeInitScript` from `bonbon-ui/theme-init` in `<head>` before CSS. It reads `localStorage['bb-theme']` and sets `data-theme` on the root element.

## Test contract

- The host carries `data-testid`; internals use `${testid}__${part}`. Every test-id part is also a documented CSS part.
- `data-state` holds a state from a fixed vocabulary (see each element below).
- With Playwright use `@bonbon-ui/testing`: `bb(page).by('id')`, `waitForMotionIdle`, `setTheme`, `setMotion`, `setAccent`.

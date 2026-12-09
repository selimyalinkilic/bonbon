---
title: 'CLI'
description: 'The bonbon command line for setup, adding components and theming.'
---

:::note
The CLI is under development and is not published yet. This page describes the planned commands.
:::

```bash
npx bonbon init
```

| Command                                                                | What it does                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bonbon init`                                                          | Detects your framework and package manager, installs `bonbon-ui` (and the wrapper), adds the token, theme and placeholder stylesheet imports, optionally fonts and the theme-init snippet, and writes `bonbon.theme.css` with commented overrides. |
| `bonbon add <component...>`                                            | Prints the import line for each component.                                                                                                                                                                                                         |
| `bonbon add <component> --eject`                                       | Copies the component source (class, styles, strings and the icons it uses) into `src/bonbon/<name>/`, rewrites imports to local base classes and registers the tag. Use `--prefix my` to register under a custom prefix.                           |
| `bonbon theme --accent mint --motion calm --radius round --depth deep` | Writes the theme override file.                                                                                                                                                                                                                    |
| `bonbon doctor`                                                        | Checks that token CSS is loaded, versions are aligned and (for SSR projects) hydration support loads before components.                                                                                                                            |

The CLI never edits files outside your project and prints every change it makes.

---
title: 'CLI'
description: 'The bonbon command line for setup, adding components and theming.'
---

```bash
npx @bonbon-ui/cli init
```

The package is `@bonbon-ui/cli`; `bonbon` on npm is an unrelated package. Install it as a dev dependency to use the short `bonbon` command shown below:

```bash
npm install -D @bonbon-ui/cli
```

Run it in the root of an existing project. Every command accepts `--cwd <dir>` to work in another directory, `-v` for the version and `-h` for help. Run `bonbon <command> --help` for one command's options.

| Command                     | What it does                                                                                                                                   |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `bonbon init`               | Sets Bonbon up: installs the packages, imports the tokens and themes CSS, adds the theme-init snippet and writes `bonbon.theme.css`.           |
| `bonbon add <component...>` | Prints the import line for each component. With `--eject` it copies the source into your project instead.                                      |
| `bonbon theme`              | Writes the override file for accent, motion, radius and depth.                                                                                 |
| `bonbon doctor`             | Checks the setup: tokens CSS imported, Bonbon package versions aligned and, in SSR projects, hydration support imported before the components. |

## init

```bash
bonbon init
```

| Option           | Effect                                                                   |
| ---------------- | ------------------------------------------------------------------------ |
| `--skip-install` | Does not run the package manager; only writes files.                     |
| `--no-wrapper`   | Does not install the framework wrapper (`@bonbon-ui/react`, `vue`, ...). |
| `--fonts`        | Also imports the optional font CSS and installs the font packages.       |
| `--force`        | Overwrites an existing `bonbon.theme.css`.                               |

## add

```bash
bonbon add button dialog
bonbon add switch --eject --prefix my
```

Without options `add` only prints the import line for each component. `--eject` copies `class.ts`, the styles, the strings and the icons the component uses into `<dir>/<component>/`, so you own the source.

| Option            | Effect                                                                               |
| ----------------- | ------------------------------------------------------------------------------------ |
| `--eject`         | Copies the component source into your project.                                       |
| `--prefix <name>` | With `--eject`: registers the tag as `<name>-<component>` (for example `my-switch`). |
| `--dir <path>`    | With `--eject`: target directory. The default is `src/bonbon`.                       |
| `--force`         | With `--eject`: overwrites files that already exist.                                 |

## theme

```bash
bonbon theme --accent mint --motion calm --radius round --depth deep
```

Writes `bonbon.theme.css`. A value you do not pass keeps what an earlier run recorded, so `bonbon theme --accent peach` changes only the accent. An invalid value is rejected and nothing is written.

| Option            | Values                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `--accent <name>` | `lilac`, `mint`, `peach`, `sky`, `butter`, `pink`                                        |
| `--motion <name>` | `mechanical`, `soft`, `calm`, `reduced`                                                  |
| `--radius <name>` | `square`, `soft`, `round`                                                                |
| `--depth <name>`  | `flat`, `low`, `base`, `deep`                                                            |
| `--file <path>`   | Override file to write. The default is `bonbon.theme.css` in `src/` or the project root. |

## doctor

```bash
bonbon doctor
```

Prints the result of each check and exits with code 1 when one fails, so it also works in a script.

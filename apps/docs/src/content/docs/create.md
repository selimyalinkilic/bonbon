---
title: 'New project'
description: 'npm create @bonbon-ui makes a working project from a template and adds ready blocks to one you have.'
---

```bash
npm create @bonbon-ui
```

It asks for a name, a framework, a template and an accent color, then writes the project and installs the packages. `npm run dev` shows the page.

| Framework                      | Made with   | Templates                              |
| ------------------------------ | ----------- | -------------------------------------- |
| None: HTML, CSS and JavaScript | Vite        | Blank and all [templates](/templates/) |
| React, Vue (typed)             | Vite        | Blank and all [templates](/templates/) |
| Svelte, Solid (typed)          | Vite        | Blank, landing page                    |
| Angular                        | Angular CLI | Blank, landing page                    |

The project holds plain code that is yours: the page, the [blocks](/blocks/) it is made of with their stylesheets, and the sample pictures. Nothing in it needs this tool again.

## Without questions

Give everything as options, for a script or an agent. With npm they come after `--`:

```bash
npm create @bonbon-ui my-shop -- --framework html --template store --accent mint
```

| Option              | Values                                                 |
| ------------------- | ------------------------------------------------------ |
| `-f`, `--framework` | `html`, `react`, `vue`, `svelte`, `angular`, `solid`   |
| `-t`, `--template`  | `blank`, `landing`, ...; the command `list` shows them |
| `-a`, `--accent`    | `lilac`, `mint`, `peach`, `sky`, `butter`, `pink`      |
| `-y`, `--yes`       | takes the first of everything that is not given        |
| `--no-install`      | only writes the files                                  |

A folder that has something in it is left alone.

## Add a block

In the folder of a project, new or not:

```bash
npx @bonbon-ui/create add pricing
```

It sees the framework in `package.json`, writes the component and its stylesheet to `src/blocks`, brings the sample pictures, installs the packages that are missing and prints the import line. `npx @bonbon-ui/create list` shows the names.

| Option              | Effect                                           |
| ------------------- | ------------------------------------------------ |
| `--dir <folder>`    | puts the files somewhere else                    |
| `--force`           | writes over files that are there; else it stops  |
| `-f`, `--framework` | for a project where the framework cannot be seen |
| `--no-install`      | prints the install command instead of running it |

In Next.js the component is marked with `'use client'`; SvelteKit and Nuxt get it where they look for components.

To set bonbonUI up in a project that has never used it, run [`bonbon init`](/cli/) first: it adds the stylesheets.

# @bonbonui/cli

[![npm version](https://img.shields.io/npm/v/@bonbonui/cli?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/cli) [![MIT license](https://img.shields.io/npm/l/@bonbonui/cli?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

The `bonbon` command line: sets [bonbonUI](https://www.npmjs.com/package/bonbonui) up in a project, copies components you want to own and checks the setup. Requires Node 24.

## Use

```sh
npx @bonbonui/cli init
```

The npm package called `bonbon` is unrelated. To use the short command, install the CLI first:

```sh
npm install -D @bonbonui/cli
npx bonbon add switch --eject
npx bonbon theme --accent mint
npx bonbon doctor
```

| Command                     | What it does                                                           |
| --------------------------- | ---------------------------------------------------------------------- |
| `bonbon init`               | Installs the packages, imports the CSS and writes `bonbon.theme.css`   |
| `bonbon add <component...>` | Prints the import lines; `--eject` copies the source into your project |
| `bonbon theme`              | Changes accent, motion, radius and depth                               |
| `bonbon doctor`             | Checks the CSS imports, package versions and hydration setup           |

## Links

- [Documentation](https://bonbonui.dev/cli/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/create`](https://www.npmjs.com/package/@bonbonui/create)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/cli/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

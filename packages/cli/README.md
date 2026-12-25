# @bonbon-ui/cli

The `bonbon` command line: sets [Bonbon](https://www.npmjs.com/package/bonbon-ui) up in a project, copies components you want to own and checks the setup. Requires Node 24.

## Use

```sh
npx @bonbon-ui/cli init
```

The npm package called `bonbon` is unrelated. To use the short command, install the CLI first:

```sh
npm install -D @bonbon-ui/cli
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

- [Documentation](https://bonbon.sylab.dev/cli/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

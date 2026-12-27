# @bonbon-ui/create

Starts a project with [bonbonUI](https://www.npmjs.com/package/bonbon-ui) and adds ready blocks to one that is there. Requires Node 24.

## Start a project

```sh
npm create @bonbon-ui
```

It asks for a name, a framework (none, React, Vue, Svelte, Angular, Solid), a template and an accent color. Without questions:

```sh
npm create @bonbon-ui my-shop -- --framework html --template store --accent mint
```

## Add a block

```sh
npx @bonbon-ui/create add pricing
npx @bonbon-ui/create list
```

The component and its stylesheet go to `src/blocks`, for the framework in your `package.json`.

## Links

- [Documentation](https://bonbon.sylab.dev/create/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

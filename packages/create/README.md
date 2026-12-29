# @bonbonui/create

Starts a project with [bonbonUI](https://www.npmjs.com/package/bonbonui) and adds ready blocks to one that is there. Requires Node 24.

## Start a project

```sh
npm create @bonbonui
```

It asks for a name, a framework (none, React, Vue, Svelte, Angular, Solid), a template and an accent color. Without questions:

```sh
npm create @bonbonui my-shop -- --framework html --template store --accent mint
```

## Add a block

```sh
npx @bonbonui/create add pricing
npx @bonbonui/create list
```

The component and its stylesheet go to `src/blocks`, for the framework in your `package.json`.

## Links

- [Documentation](https://bonbonui.dev/create/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

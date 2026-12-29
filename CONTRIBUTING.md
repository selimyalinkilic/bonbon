# Contributing to bonbonUI

Thanks for helping. For a small fix, open a pull request right away. For a new component or a larger
change, open an [issue](https://github.com/sylabhq/bonbonui/issues/new/choose) first, so nobody works
for nothing. Report security problems [privately](SECURITY.md).

## Setup

```sh
pnpm install     # Node 24 and pnpm 12; installs the git hooks
pnpm build && pnpm lint && pnpm typecheck && pnpm test
```

## Workflow

- Start from `development` with a branch (`feat/short-name`, `fix/short-name`) and open the pull
  request into `development`. `main` is what is live on [bonbonui.dev](https://bonbonui.dev).
- Run the tests of what you changed: `cd packages/core && pnpm test <file>`. Before a pull request
  run `pnpm lint`, `pnpm typecheck`, `pnpm build` and `pnpm test`, one after the other.
- There is no CI on pull requests at the moment: write the results into the pull request.
- `pnpm test:e2e` runs the browser tests; `BONBON_BROWSERS=chromium` keeps it to one browser.
- TypeScript, strict, ESM only, `.js` extensions in relative imports, no default exports, no
  decorators. Styles use tokens only; literal durations in `css` templates are a lint error.
- Commits follow Conventional Commits (`feat(switch): add indeterminate state`).
- Packages that are published need a changeset (`pnpm changeset`).

## Privacy

No tracked file may contain personal data, employer or customer names, absolute local paths,
credentials or internal hostnames. Use neutral example content (`example.com`, "Robin").
`pnpm guard:privacy` runs in the git hooks. To add your own private patterns,
copy `.guard-patterns.example` to `.guard-patterns` (untracked) and edit it. The guard reports
only "private pattern #n", never the pattern.

Documentation that must describe a forbidden shape marks that line with the `guard:allow` marker.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

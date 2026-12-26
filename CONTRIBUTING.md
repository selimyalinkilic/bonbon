# Contributing to Bonbon

Thanks for helping. The workflow and conventions are below.

## Setup

```sh
pnpm install     # Node 24 and pnpm 12; installs the git hooks
pnpm build && pnpm lint && pnpm typecheck && pnpm test
```

## Workflow

- Work on a branch named `wp-XX-short-name` (or `t-XX-short-name` for test packages).
  `pnpm check-ownership` fails when a branch changes files outside the paths its work package
  owns (it reads the map named in `BONBON_OWNERSHIP_FILE` and is skipped when that is unset).
- TypeScript, strict, ESM only, `.js` extensions in relative imports, no default exports, no
  decorators. Styles use tokens only; literal durations in `css` templates are a lint error.
- Commits follow Conventional Commits (`feat(switch): add indeterminate state`).
- Packages that are published need a changeset (`pnpm changeset`).

## Privacy

No tracked file may contain personal data, employer or customer names, absolute local paths,
credentials or internal hostnames. Use neutral example content (`example.com`, "Robin").
`pnpm guard:privacy` runs in the pre-commit hook and in CI. To add your own private patterns,
copy `.guard-patterns.example` to `.guard-patterns` (untracked) and edit it. The guard reports
only "private pattern #n", never the pattern.

Documentation that must describe a forbidden shape marks that line with the `guard:allow` marker.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

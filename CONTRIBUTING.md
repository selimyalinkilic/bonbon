# Contributing to Bonbon

Thanks for helping. The binding rules are in [`docs/PLAN.md`](docs/PLAN.md): section 0 (decisions),
section 11 (conventions) and the work package you are working on in section 13.

## Setup

```sh
pnpm install     # Node 24 and pnpm 12; installs the git hooks
pnpm build && pnpm lint && pnpm typecheck && pnpm test
```

## Workflow

- Work on a branch named `wp-XX-short-name` (or `t-XX-short-name` for test packages).
  `pnpm check-ownership` fails when a branch changes files outside the paths its work package
  owns (`docs/ownership.json`).
- TypeScript, strict, ESM only, `.js` extensions in relative imports, no default exports, no
  decorators. Styles use tokens only; literal durations in `css` templates are a lint error.
- Commits follow Conventional Commits (`feat(switch): add indeterminate state`).
- Packages that are published need a changeset (`pnpm changeset`).
- Record a deviation from the plan as a short ADR in `docs/adr/`.

## Privacy

No tracked file may contain personal data, employer or customer names, absolute local paths,
credentials or internal hostnames. Use neutral example content (`example.com`, "Deniz").
`pnpm guard:privacy` runs in the pre-commit hook and in CI. To add your own private patterns,
copy `.guard-patterns.example` to `.guard-patterns` (untracked) and edit it. The guard reports
only "private pattern #n", never the pattern.

Documentation that must describe a forbidden shape marks that line with the `guard:allow` marker.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

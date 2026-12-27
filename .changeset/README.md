# Changesets

Every pull request that changes a published package adds a changeset (`pnpm changeset`).
All public packages share one fixed version group (`.changeset/config.json`). While Bonbon is
in `0.x`, a breaking change bumps the minor version.
`pnpm version-packages` turns the waiting changesets into versions and changelogs, `pnpm release`
builds, checks and publishes to npm.

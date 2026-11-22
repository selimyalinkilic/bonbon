# Changesets

Every pull request that changes a published package adds a changeset (`pnpm changeset`).
All public packages share one fixed version group (`.changeset/config.json`). While Bonbon is
in `0.x`, a breaking change bumps the minor version. Releases are published by
`.github/workflows/release.yml`, which stays disabled until the repository is public.

## Summary

<!-- What changes and why, in a few lines. -->

## Checklist

- [ ] Branch is named `wp-XX-*` or `t-XX-*` and `pnpm check-ownership` passes
- [ ] `pnpm lint && pnpm typecheck && pnpm build` pass
- [ ] `pnpm guard:privacy` passes (no personal data, internal hostnames, local paths or tokens)
- [ ] A changeset is added when a published package changes
- [ ] Deviations from `docs/PLAN.md` are recorded as an ADR in `docs/adr/`

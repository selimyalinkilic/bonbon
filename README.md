# Bonbon

Bonbon is an open-source, framework-agnostic web UI library: Web Components with pastel fills,
2px dark borders, hard offset shadows that press down, soft radii and spring motion. CSS first,
dark mode built in, wrappers for React, Vue, Svelte, Angular and Solid generated from the
Custom Elements Manifest.

Status: scaffold only. The implementation plan is in [`docs/PLAN.md`](docs/PLAN.md) and the
design source is in [`design/`](design/).

## Development

Requires Node 24 (see `.nvmrc`) and pnpm 12.

```sh
pnpm install
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm guard:privacy
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the workflow and conventions.

## License

MIT, see [`LICENSE`](LICENSE).

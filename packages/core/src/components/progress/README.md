# bb-progress

A bar or a ring that shows how far something is. With `value` and `max`, or `indeterminate`.

- `variant`: `bar` (default) or `ring`; `show-value` writes the percentage.
- `role="progressbar"`, `aria-valuenow/min/max` and `aria-valuetext` are added in the browser; there is no `aria-valuenow` while it is indeterminate.
- At 100% the state is `complete`: a mint fill and a small pop; `celebrate` adds confetti.
- Under reduced motion the stripes rest and there is no pop.

See `bb-progress.mdx` for the details.

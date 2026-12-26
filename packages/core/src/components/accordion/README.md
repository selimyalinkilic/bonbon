# bb-accordion

Sections whose content opens with a small spring: the group `bb-accordion` and its `bb-accordion-item`.

- `exclusive` keeps only one item open at a time (the group gives the native `<details name>`).
- An item has `open`, `disabled` and `heading-level` (2 to 6, 3 by default); its heading goes into the slot `summary`.
- The event `bb-toggle` carries `{ open }`.
- Without `::details-content` in Firefox the content opens without an animation.

See `bb-accordion.mdx` for the details.

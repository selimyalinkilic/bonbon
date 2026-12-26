# bb-tabs

Tabs (`bb-tabs`, `bb-tab` and `bb-tab-panel`): a pastel marker slides between them.

- A tab and its panel share a `value`; write `slot="tab"` on `bb-tab` for the server markup.
- Arrows, Home and End move; with `activation="manual"` Enter or Space chooses.
- `orientation="vertical"` puts them in a column.
- The event `bb-change` tells the choice (`detail.value`).

See `bb-tabs.mdx` for the details.

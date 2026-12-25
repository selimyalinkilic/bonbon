# bb-menu

A button that opens a list of actions: `bb-menu` with `bb-menu-item`s.

- Put the button in the `trigger` slot; an `<hr>` separates groups.
- `bb-choose` reports the chosen item; `preventDefault()` keeps the menu open.
- Items: `value`, `type="checkbox"` with `checked`, `variant="danger"`, `disabled`, slots `start` and `end`.
- Arrow keys, Home, End, typeahead, Escape and Tab work as in the APG menu button.

See `bb-menu.mdx` for the details. For choosing a value in a form use `bb-select`.

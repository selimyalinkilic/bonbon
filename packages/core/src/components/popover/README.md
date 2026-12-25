# bb-popover

A small panel that opens next to its button and holds any content.

- Put the button in the `trigger` slot and the content after it.
- `placement`: `bottom-start` (default), `bottom`, `bottom-end`, `top-start`, `top`, `top-end`, `left`, `right`; it flips when there is no room.
- Closes with Escape, a click elsewhere, tabbing out, `close()` or a button with `command="--close"`.
- Focus goes to the popover, or to the element with `autofocus`.

See `bb-popover.mdx` for the details. For a list of actions use `bb-menu`, for a question `bb-dialog`.

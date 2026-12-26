# bb-dialog

A dialog on the native `<dialog>`: focus trap, Escape and the return of the focus are built in.

- `open`, `non-modal`, `non-dismissible`, `size` (`sm`, `md`, `lg`, `full`), `label`.
- `bb-request-close` can be canceled; its reason is `escape`, `backdrop`, `close-button` or `api`.
- `bb-after-close` comes when the exit animation is over.
- Slots: `heading`, the default one, `footer`, `close`.

See `bb-dialog.mdx` for the details.

# bb-drawer

A panel that slides in from an edge of the screen, built on `bb-dialog`.

- `placement`: `end` (default), `start`, `top`, `bottom`; `size`: `sm`, `md`, `lg`, `full`.
- Opens with `open`, `show()` or `commandfor`; closes with Escape, the backdrop, the close button or a swipe on touch.
- `bb-request-close` is cancelable; `detail.reason` tells who asked.
- `non-modal` keeps the page behind usable.

See `bb-drawer.mdx` for the details.

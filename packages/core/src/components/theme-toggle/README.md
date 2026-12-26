# bb-theme-toggle

A button that changes between light, dark and, if wanted, the system theme. The choice is kept in `localStorage` and a cookie.

- Sets `data-theme` on `target` (`:root` by default); `system` removes it.
- Put the script `bonbon-ui/theme-init` into the `<head>` so that a reload does not flash.
- `cycle="three"` includes the system theme; `storage-key=""` keeps nothing.
- `transition`: `none`, `fade`, `reveal` (a circle that opens from the button).

See `bb-theme-toggle.mdx` for the details.

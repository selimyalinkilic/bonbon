# bb-slider

A slider that picks a number from a range, with a thumb that springs to its place.

- `value`, `min`, `max` and `step` work as on a native range input, but `value` starts at 0; `step="0"` allows any value.
- `show-value` shows the number next to the label, `unit` (`percent`, `kilometer`, `minute`) or the `formatValue` function writes it.
- `label`, `description`, `disabled` and `size` work as on `bb-input`.
- Takes part in forms: name, value, reset.

See `bb-slider.mdx` for the details.

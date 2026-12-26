# bb-number-field

A field for a number with buttons to step it up and down.

- `value` is a number, or `null` while the field is empty; `min`, `max` and `step` set the limits.
- Reads and writes numbers the way the page language does (`1.234,5` or `1,234.5`).
- The `start` and `end` slots hold a currency sign or a unit.
- `label`, `description`, `error`, `required`, `readonly`, `disabled` and `size` work as on `bb-input`.

See `bb-number-field.mdx` for the details.

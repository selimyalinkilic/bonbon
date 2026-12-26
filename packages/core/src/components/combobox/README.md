# bb-combobox

A text field that filters a list of `bb-option`s while you type.

- `value` is the value of the chosen option; the text in the field is only a search until one is picked.
- The search ignores case and accents: `mugla` finds `Muğla`.
- Text that matches nothing is not kept: leaving the field brings the chosen label back.
- `label`, `description`, `error`, `required`, `disabled`, `clearable` and `size` work as on `bb-input`.

See `bb-combobox.mdx` for the details.

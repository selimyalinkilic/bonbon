A checkbox for more than one choice: it fills with the accent color when checked, and its mark is drawn in CSS.

Use a native `<input type="checkbox" class="bb-check">` inside a `<label class="bb-field">`; you give the label text. The state is the native `checked` attribute, and tests use `toBeChecked()`.

- Use Segmented when only one can be chosen.
- Give it an `aria-label` when it stands without a label, as in list rows.
- The box sinks by 2px when pressed; the mark grows into place.

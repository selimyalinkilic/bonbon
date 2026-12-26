An accordion that opens its content with a small spring when the heading is pressed, in CSS only.

Use the native `<details class="bb-acc">` and `<summary>`; the content is a `<p>` or another block. The height is animated with `::details-content` and `interpolate-size`; a browser without them opens the content without an animation and it stays usable. The state is the native `open` attribute.

- The heading is a question or a short name, not a call to action.
- Several accordions of a group are stacked with `space-3` between them.
- The "+" sign turns by 135° into a "×" when it opens.
- `data-motion` changes the motion character; "Calm" does not overshoot.

One choice out of 2 to 4 options: a dark thumb slides from one to the next with a small spring.

Put pairs of `<input type="radio">` and `<label>` into `<div class="bb-seg" role="radiogroup" style="--bb-n:3">` (the input first, then the label; each pair joined by a unique `id` and `for`, all with the same `name`). `--bb-n` is the number of options. No JavaScript is needed; the thumb is placed with CSS `:has()`.

- Use 2 to 4 options; a dropdown list suits more.
- Use Checkbox for more than one choice.
- Labels are short and set in mono ("Mechanical", "Soft", "Calm").
- The thumb follows the `data-motion` character.

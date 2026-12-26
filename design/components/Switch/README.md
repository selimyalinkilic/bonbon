A switch that takes effect at once: the same hard shadow and sinking surface, with a thumb that springs into place.

Put `<span class="bb-switch__thumb"></span>` into `<button class="bb-switch" role="switch" aria-checked="true">` and name it with `aria-labelledby`. Update `data-state` (`on` / `off`) together with `aria-checked`; tests read it.

- Use Switch when the effect is immediate; use Checkbox for a form field that needs "Save".
- The label describes the state that is on: "Notifications", not "Turn notifications on or off".
- The thumb widens while it is held and settles when it is let go.
- Do not show on and off by color alone; the position of the thumb shows it too.

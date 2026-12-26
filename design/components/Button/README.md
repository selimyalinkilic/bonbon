A button with a hard shadow that sinks into it when pressed: it says one action in one word.

Use a native `<button class="bb-btn">`; the label is a verb ("Save", "Cancel"). Add `bb-btn--ghost` for a secondary action. The accent color comes from `data-accent` on a container.

- One primary (accent) button per screen; the others are `bb-btn--ghost`.
- A disabled button has `disabled`; its shadow stays and it does not move.
- It lifts by 1px on hover and sinks by 4px when pressed. `data-motion` changes the motion character.
- Give it a stable `data-testid` for tests; do not rely on the class or the label.
- Do not put an emoji in a button or label it "OK" or "Yes".

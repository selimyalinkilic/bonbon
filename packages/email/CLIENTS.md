# Email client checklist

Manual pass before a release. Open each built file from `dist/templates` (or send it through a test inbox) and tick the box. Paid previews (Litmus, Email on Acid) are optional.

For every client check: layout holds at 600px and 375px, buttons are clickable and have a visible shape, text stays readable, and the hard-shadow border (thicker right and bottom edge) is present.

| Client                  | Light | Dark | Notes                                                                 |
| ----------------------- | ----- | ---- | --------------------------------------------------------------------- |
| Gmail web               | [ ]   | n/a  | Ignores `prefers-color-scheme`; the light design is the fallback.     |
| Gmail iOS               | [ ]   | [ ]  | Partial inversion: borders and pastel fills must stay visible.        |
| Gmail Android           | [ ]   | [ ]  | Forced inversion; check logos and borders.                            |
| Apple Mail (macOS, iOS) | [ ]   | [ ]  | Web fonts load; `prefers-color-scheme` rules apply.                   |
| Outlook Windows         | [ ]   | [ ]  | Square corners expected; VML buttons render; ghost table keeps 600px. |
| Outlook Mac             | [ ]   | [ ]  |                                                                       |
| Outlook.com / web       | [ ]   | [ ]  | Uses the `[data-ogsc]` and `[data-ogsb]` rules in dark mode.          |
| Yahoo Mail              | [ ]   | [ ]  |                                                                       |

## Inverted simulation

Storybook has an "inverted" theme (`filter: invert(1) hue-rotate(180deg)`). For each template confirm that borders do not disappear and text keeps its contrast.

## Automated checks (already in `pnpm test:email`)

html-validate, caniemail lint against the target clients, size budget (60 KB), VML fallback for every button, both dark rule sets present.

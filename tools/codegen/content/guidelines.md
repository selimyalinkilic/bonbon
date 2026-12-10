## Do and don't

Source of truth for the do/don't list in llms-full.txt and the consumer skill.

- Do write button and action labels as verbs ("Save", "Cancel", "Kaydet", "Vazgec"). Do not write "OK", "Yes" or "Tamam".
- Do not use emoji in labels, headings or messages. Use `bb-icon` for pictograms.
- Do not communicate status by color alone. Pair color with an icon, text or a `data-state` change.
- Do keep one primary (`solid`) `bb-button` per view; secondary actions are `ghost`; destructive ones are `danger`.
- Do write sentence case, not Title Case or ALL CAPS in source text.
- Do keep the focus ring visible. Never remove it with `outline: none`.
- Do style with tokens (`var(--bb-...)`), not hex values. Override tokens on any selector instead of editing component CSS.
- Do use `data-accent`, `data-motion`, `data-theme`, `data-radius` and `data-depth` on an ancestor instead of per-component hacks.
- Do give every element you test a stable `data-testid`; read `data-state` instead of CSS classes.
- Do give icon-only controls an accessible name (`label` on `bb-icon`, or visible text).
- Do respect reduced motion; never hide meaning behind an animation.
- Do not use `!important`, vendor prefixes or `::part()` names that are not documented.
- Do load `themes.css`, `tokens.css` and `undefined.css` once at the app root, and import only the components you use.
- Do inline the theme-init snippet in `<head>` before CSS when you persist the theme, so the page never flashes the wrong theme.

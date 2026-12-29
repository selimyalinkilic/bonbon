---
title: 'Theming overview'
description: 'Tokens, data attributes and parts: how to restyle bonbonUI.'
---

bonbonUI is customised from the outside, in this order of preference:

1. **Tokens.** Override any `--bb-*` custom property on any selector.
2. **Data attributes** on any ancestor: `data-preset`, `data-theme`, `data-accent`, `data-motion`, `data-radius`, `data-depth`. The `accent` attribute works on a single element.
3. **CSS parts.** Style internals with `::part()`. Part names are stable API; each is listed on the component page.
4. **Component custom properties** such as `--bb-switch-width`, documented per element.

```css
:root {
  --bb-lilac: oklch(0.82 0.1 300); /* retune a pastel */
}
.checkout {
  --bb-radius-scale: 0; /* square corners in this subtree */
}
bb-button::part(base) {
  letter-spacing: 0.02em;
}
```

The [theme builder](/themes/) writes this code for you.

## Ready themes

[Mono, Forest, Ocean, Sunset and Neon](/theming/presets/) change everything at once with one attribute: `data-preset`.

## Layers

The global stylesheets declare `@layer bonbon.tokens, bonbon.presets, bonbon.themes, bonbon.base;`. Your own unlayered CSS always wins, with no specificity wars.

## The pages in this section

- [Ready themes](/theming/presets/)
- [Dark mode](/theming/dark-mode/)
- [Accent colors](/theming/accents/)
- [Motion modes](/theming/motion-modes/)
- [Radius and depth](/theming/shape/)

## Fonts

The library never fetches fonts. Tokens name Gabarito (display), Figtree (text) and JetBrains Mono, with system fallbacks. Opt in to self-hosted fonts with `@bonbonui/tokens/fonts.css`, or add your own `link` tag.

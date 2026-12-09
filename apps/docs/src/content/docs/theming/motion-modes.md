---
title: 'Motion modes'
description: 'Mechanical, soft, calm and reduced: the data-motion attribute.'
---

`data-motion` on any ancestor picks the **motion character** for everything inside it.

| Value          | Feel                                     | Stagger | Travel |
| -------------- | ---------------------------------------- | ------- | ------ |
| none (default) | Mechanical: crisp springs                | 40 ms   | 8 px   |
| `soft`         | Softer, longer springs                   | 60 ms   | 8 px   |
| `calm`         | Quiet cubic easing                       | 25 ms   | 4 px   |
| `reduced`      | Transforms are instant; short fades stay | 0       | 0      |

```html
<main data-motion="calm">...</main>
```

## Reduced motion

`prefers-reduced-motion: reduce` maps to `reduced` automatically. You can also force it with the attribute, which is handy for docs, screenshots and tests. The rule is "reduce, do not remove meaning": travel and springs go away, but opacity and color fades keep a short 120 ms so state changes stay perceptible. Decorative loops (pulse, shimmer, shake, spin) become static or opacity-only.

## Working variables

Components use only these variables, derived from the tokens in `themes.css`:

| Variable                           | Purpose                               |
| ---------------------------------- | ------------------------------------- |
| `--bb-dur`, `--bb-ease`            | Main spring                           |
| `--bb-dur-press`                   | Press-in                              |
| `--bb-dur-exit`                    | Exits are faster than entrances       |
| `--bb-dur-fade`                    | Opacity and color                     |
| `--bb-ease-exit`                   | Exits never overshoot                 |
| `--bb-stagger`, `--bb-stagger-max` | Per-item delay and its cap            |
| `--bb-distance`                    | Entrance travel                       |
| `--bb-depth`                       | Shadow depth, also the press distance |

Use them in your own CSS so your animations follow the active character. See [Motion](/motion/).

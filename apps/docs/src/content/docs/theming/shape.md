---
title: 'Radius and depth'
description: 'Tune corner roundness and shadow depth with data attributes.'
---

## Radius

`data-radius` scales every corner through `--bb-radius-scale`.

| Value            | Scale |
| ---------------- | ----- |
| `square`         | 0     |
| `soft` (default) | 1     |
| `round`          | 1.5   |

```html
<div data-radius="round">...</div>
```

Tokens `--bb-radius-sm`, `--bb-radius-md`, `--bb-radius-lg` and `--bb-radius-pill` are multiplied by the scale.

## Depth

`data-depth` sets `--bb-depth`, the offset of the hard shadow. It is also the distance a button travels when pressed.

| Value            | Depth |
| ---------------- | ----- |
| `flat`           | 0     |
| `low`            | 2 px  |
| `base` (default) | 4 px  |
| `deep`           | 6 px  |

Shadows are rebuilt from the depth: rest uses the full depth, hover adds 1 px, pressed is 0. The shadow has the color of `--bb-line`, which is why it turns light on dark surfaces. Set `--bb-shadow-color` for another one and `--bb-shadow-blur` for a soft shadow.

```html
<section data-radius="square" data-depth="deep">
  <bb-card>Sharp corners, deep shadow</bb-card>
</section>
```

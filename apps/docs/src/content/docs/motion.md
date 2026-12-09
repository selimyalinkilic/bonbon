---
title: 'Motion'
description: 'How bonbonUI moves, and how to move with it.'
---

bonbonUI motion is mechanical and springy: things press into their shadow, lift on hover and land with a small overshoot. Everything is driven by tokens, so a single attribute changes the whole feel.

## Rules every element follows

- Only `transform`, `translate`, `opacity`, `clip-path` and small `box-shadow` changes animate.
- Exits are faster than entrances and never overshoot.
- Disabled and busy controls do not move.
- Infinite loops pause off-screen and stop under reduced motion.
- Reduced motion keeps meaning: short fades remain.

## Tokens

| Token                                    | Meaning                     |
| ---------------------------------------- | --------------------------- |
| `--bb-dur-base`                          | Mechanical spring duration  |
| `--bb-dur-soft`                          | Soft spring duration        |
| `--bb-dur-calm`                          | Calm duration               |
| `--bb-ease-mechanical`, `--bb-ease-soft` | Spring easings (`linear()`) |
| `--bb-ease-calm`                         | Cubic easing                |

`themes.css` derives the working variables (`--bb-dur`, `--bb-ease`, `--bb-stagger`, `--bb-distance`, `--bb-depth`) from the active character. See [Motion modes](/theming/motion-modes/) for the full list.

## Using the motion in your own code

```css
.my-panel {
  transition:
    transform var(--bb-dur) var(--bb-ease),
    opacity var(--bb-dur-fade) linear;
}
.my-panel[hidden] {
  transform: translateY(var(--bb-distance));
  opacity: 0;
}
```

Because the values come from variables, your component calms down under `data-motion="calm"` and stops traveling under reduced motion with no extra code.

## Waiting for motion in tests

While an element animates it carries `data-animating`. Use `waitForMotionIdle` from `@bonbon-ui/testing`, or force `data-motion="reduced"` for stable screenshots. See [Testing](/testing/).

## Per element

Each component page lists what moves under "Motion".

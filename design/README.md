Bonbon is an interface language that joins soft pastel colors with surfaces that have hard borders and sink when pressed: candy colors, thick dark borders, hard shadows that fall to the lower right, and a springy motion that settles into place.

This system is the design source of the open source UI library of the same name. The motion runs in pure CSS, and the core components depend on no framework.

## Content

- Write in English. Use sentence case: only the first letter is a capital ("Turn on notifications", "Delete the account").
- A button label is a verb and says one action: "Save", "Cancel", "Delete". Do not write "OK" or "Yes".
- No emoji. Give a status in color and words together, never in color alone.
- An error says what happened and what to do: "The file is larger than 5 MB. Choose a smaller one."
- Small headings (`eyebrow`) are set in the mono typeface and in capitals; use capitals nowhere else.

## Visual basics

- **Pastel fill, dark border.** Accent surfaces have a flat pastel fill (`lilac`, `mint`, `peach`, `sky`, `butter`, `pink`); there are no gradients. The hard border and shadow balance the softness of the pastel: that pairing is the signature of Bonbon.
- The page is `bg` (pale lilac), surfaces (card, panel, accordion) are `surface`. Text is `ink`, supporting text `ink-2`.
- Text and marks on a pastel fill are `on-pastel`, in the dark theme too.
- The accent is `lilac` by default. `data-accent="mint|peach|sky|butter|pink"` on a container changes the accent of every component inside.
- Colors have a meaning: `mint` success, `sky` information, `butter` warning, `pink` error. Say the status in words next to the color.
- Every interactive surface has a 2px `line` border and a hard shadow to the lower right (`shadow-rest`). Do not use blurred shadows.
- Corners are soft: checkbox `radius-sm`; button, accordion and segmented `radius-md`; card `radius-lg`; switch `radius-pill`. The corner radius is a theme parameter.
- Type: headings in `Gabarito` (`display`, `title`), body in `Figtree` (`body`, `label`), small headings and code in `JetBrains Mono` (`eyebrow`, `code`).
- Spacing comes from the steps `space-1` to `space-7`. Inside a card `space-5`, between sections `space-6`.
- Focus ring: 3px `ink`, 3px outside. No component turns it off.
- There are two themes, `light` and `dark`. Always use colors by their token name; never write a fixed hex value.

## Motion

Motion is a theme parameter. `data-motion` on a container changes its character:

| Character | Attribute | Duration | Curve |
| --- | --- | --- | --- |
| Mechanical (default) | none | `dur-base` | `ease-mechanical`: leaves fast, overshoots a little, settles |
| Soft | `data-motion="soft"` | `dur-soft` | `ease-soft`: starts slowly, settles late |
| Calm | `data-motion="calm"` | `dur-calm` | `ease-calm`: no overshoot |

- The spring curves are written in CSS `linear()`; no JavaScript animation library is needed.
- On hover a surface lifts by 1px to the upper left (`shadow-hover`). When pressed it sinks by 4px into the place of its shadow (`shadow-pressed`) and springs back.
- With `prefers-reduced-motion` all durations go to zero in one place.

## Test contract

Components give test authors a surface that does not depend on CSS classes or texts. The components of this system are plain CSS, so the contract is:

- Native controls (Checkbox, Segmented, Accordion) tell their state with their own native attributes: `checked` and `<details open>`. Tests read these directly (`toBeChecked()`, `open`).
- Switch has no native counterpart and tells its state with `aria-checked` and `data-state` (`on` / `off`).
- Every example has a stable `data-testid`; do not rely on class names.

```
await expect(page.getByTestId('notifications')).toHaveAttribute('data-state', 'on')
```

In the Web Components core the contract has one form for all components (`data-state`).

## Components

`Button`, `Switch`, `Checkbox`, `Segmented`, `Accordion`. All are `bb-` classes in `components/bundle.css`. `Accordion` and `Segmented` need no JavaScript; `Switch` needs a small script that changes `aria-checked` and `data-state`.

The other components of the library are designed in its code.

## Icons

The icon set is in `icons/`. The check mark is drawn in CSS and the accordion sign is a "+" character. A new icon has one color, a line of 2 to 3px and round ends; emoji are not used.

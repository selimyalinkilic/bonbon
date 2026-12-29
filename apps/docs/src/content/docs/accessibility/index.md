---
title: 'Accessibility'
description: 'What bonbonUI takes care of, what is left to you, and what has not been checked yet.'
---

bonbonUI aims for WCAG 2.2 level AA in every component used as documented. It also targets two AAA criteria: focus appearance and animation from interactions. The [conformance report](/accessibility/conformance/) goes through the criteria one by one.

:::note
Automated and keyboard checks run in Chromium. The screen reader pass and the checks in Firefox and Safari are still to be done; the report lists what is open.
:::

## What the components do

- Use native elements where they exist and the ARIA Authoring Practices patterns elsewhere.
- Work with the keyboard alone. Each [component page](/components/) lists its keys.
- Show a clear focus ring and keep targets at least 24 by 24 pixels.
- Say state in more than color: shape, icon or text changes too.
- Speak their built-in strings in English; dates and numbers follow the closest `lang`.

## User preferences

| Preference     | What happens                                                                  |
| -------------- | ----------------------------------------------------------------------------- |
| Reduced motion | Movement stops, short fades stay. See [motion modes](/theming/motion-modes/). |
| Forced colors  | System colors; hard shadows become borders.                                   |
| More contrast  | Borders of focusable parts are at least 3 pixels.                             |
| Dark mode      | Follows the system or `data-theme`. See [dark mode](/theming/dark-mode/).     |
| Right to left  | Layout mirrors and the left and right arrow keys swap.                        |
| Zoom           | Works at 320 pixels wide and with 200% text.                                  |

## What is left to you

- Give every control a label, and every icon that carries meaning a `label`.
- Page structure: title, landmarks, heading order, language.
- Contrast of colors you override.
- Time limits: use `duration="0"` for toasts people must not miss.
- A way out of a `non-dismissible` dialog.

## Report a problem

Open an issue in the [GitHub repository](https://github.com/selimyalinkilic/bonbonui/issues) with the component, the browser and the assistive technology you use. Accessibility problems are treated as bugs.

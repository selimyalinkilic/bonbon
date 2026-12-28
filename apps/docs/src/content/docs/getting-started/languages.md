---
title: 'Languages'
description: 'Dates, numbers and built-in texts in the language of your page.'
---

Every element takes the language of the closest `lang`, so one attribute on the page is enough:

```html
<html lang="de"></html>
```

A part of the page can have another one: `<bb-date-picker lang="fr">`.

## What follows by itself

The browser knows how each language writes these, so there is nothing to translate and nothing to load:

- names of months and days, the order of day, month and year, and the first day of the week
- 12 or 24 hours in `bb-time-picker`; `hours="24"` or `hours="12"` decides for every language
- numbers, percent and units
- names of countries

Values stay the same in every language: `2026-12-17`, `21:45`, `1.5`.

## Built-in texts

The few words an element brings itself, such as "Next month" or "Please fill in this field", are in English. Give your own for any language:

```js
import { setStrings } from 'bonbon-ui';

setStrings('de', {
  // for every element that has the text
  '*': { required: 'Bitte ausfüllen' },
  // for one element
  'bb-calendar': { previous: 'Voriger Monat', next: 'Nächster Monat' },
  'bb-date-picker': { open: 'Kalender öffnen', late: 'Spätestens am {day}' },
});
```

- [`strings.json`](/strings.json) lists every element with its keys and English texts. It is also in the packages, as `bonbon-ui/strings.json`, `@bonbon-ui/editor/strings.json`, `@bonbon-ui/lightbox/strings.json`, `@bonbon-ui/video/strings.json`, `@bonbon-ui/cropper/strings.json`, `@bonbon-ui/annotate/strings.json`, `@bonbon-ui/hotspots/strings.json`, `@bonbon-ui/form-builder/strings.json` and `@bonbon-ui/charts/strings.json`.
- Keep what stands in braces, such as `{day}`: a value goes there.
- `de` also serves `de-AT`; add `de-AT` for what is different there. A text you leave out stays English.
- `setStrings('en', …)` changes the English ones.
- With [server rendering](/getting-started/ssr/), call it on the server and in the browser.

Labels, placeholders and messages that you write in the markup are yours already.

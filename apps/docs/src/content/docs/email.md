---
title: 'Email'
description: 'Email-safe components and templates in the bonbonUI style.'
---

`@bonbon-ui/email` renders email-safe HTML (tables, inline styles, no shadows or scripts) that keeps the pastel, hard-shadow look. Everything is a pure function that returns a string.

```bash
npm install @bonbon-ui/email
```

## Render a template

```ts
import { renderEmail, welcome } from '@bonbon-ui/email';

const { html, text, warnings } = renderEmail(
  welcome,
  {
    name: 'Deniz',
    ctaUrl: 'https://app.example.test/start',
    unsubscribeUrl: 'https://app.example.test/unsubscribe',
  },
  { locale: 'en' },
);
```

`renderEmail` returns the HTML, a plain-text alternative and a list of warnings (size, links without `href`, images without `alt`).

## Templates

`welcome`, `verifyEmail`, `passwordReset`, `receiptTemplate`, `weeklyDigest` and `notification`. Each renders in `tr` and `en`.

## Build your own

Compose the building blocks: `emailDocument`, `container`, `section`, `header`, `heading`, `text`, `button`, `buttonGroup`, `card`, `badge`, `divider`, `spacer`, `summaryRow`, `receipt`, `keyValue`, `digestList`, `codeBlock`, `footer` and `socialRow`. Use the `html` tag for templates: interpolations are escaped by default, `raw()` opts out.

```ts
import { button, defineTemplate, heading, html, text } from '@bonbon-ui/email';
```

## How the look survives email

- Layout uses `table` elements only, with a working fallback for clients without media queries.
- Buttons are bulletproof (with VML for Outlook).
- The hard shadow becomes thicker right and bottom borders, which every client renders.
- Dark mode: `prefers-color-scheme` rules swap surface and text colors; pastels with dark text stay as they are. Outlook apps get matching `data-ogsc` and `data-ogsb` rules.
- No SVG, no CSS variables, no flex or grid, no scripts.

## CLI

```bash
bonbon-email build --out dist
bonbon-email preview
```

`build` writes each template as HTML and plain text in both locales; `preview` serves a page that lists them.

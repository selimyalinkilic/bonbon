# @bonbonui/email

[![npm version](https://img.shields.io/npm/v/@bonbonui/email?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/email) [![MIT license](https://img.shields.io/npm/l/@bonbonui/email?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Email-safe components, six templates and a renderer in the [bonbonUI](https://www.npmjs.com/package/bonbonui) style. Tables and inline styles only: no SVG, no CSS variables, no scripts. For Node 24.

[![An order confirmation made with the email components](https://bonbonui.dev/share/email.png)](https://bonbonui.dev/email/)

## Install

```sh
npm install @bonbonui/email
```

## Use

```ts
import { renderEmail, welcome } from '@bonbonui/email';

const { html, text, warnings } = renderEmail(
  welcome,
  {
    name: 'Robin',
    ctaUrl: 'https://app.example.com/start',
    unsubscribeUrl: 'https://app.example.com/unsubscribe',
  },
  { locale: 'en' },
);
```

Templates: `welcome`, `verifyEmail`, `passwordReset`, `receiptTemplate`, `weeklyDigest`, `notification`, in English. `npx bonbon-email preview` shows them all in the browser.

## Links

- [Documentation](https://bonbonui.dev/email/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/tokens`](https://www.npmjs.com/package/@bonbonui/tokens)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/email/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

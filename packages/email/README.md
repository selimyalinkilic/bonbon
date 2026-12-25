# @bonbon-ui/email

Email-safe components, six templates and a renderer in the [Bonbon](https://www.npmjs.com/package/bonbon-ui) style. Tables and inline styles only: no SVG, no CSS variables, no scripts. For Node 24.

## Install

```sh
npm install @bonbon-ui/email
```

## Use

```ts
import { renderEmail, welcome } from '@bonbon-ui/email';

const { html, text, warnings } = renderEmail(
  welcome,
  {
    name: 'Deniz',
    ctaUrl: 'https://app.example.com/start',
    unsubscribeUrl: 'https://app.example.com/unsubscribe',
  },
  { locale: 'en' },
);
```

Templates: `welcome`, `verifyEmail`, `passwordReset`, `receiptTemplate`, `weeklyDigest`, `notification`, each in Turkish and English. `npx bonbon-email preview` shows them all in the browser.

## Links

- [Documentation](https://bonbon.sylab.dev/email/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.

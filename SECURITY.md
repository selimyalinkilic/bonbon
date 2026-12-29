# Security

## Supported versions

bonbonUI is in 0.x. Fixes go into the newest minor version; please update before you report.

## Report a vulnerability

Do not open a public issue. Report it
[privately on GitHub](https://github.com/sylabhq/bonbonui/security/advisories/new).

Please tell us:

- the package and its version,
- what an attacker can do,
- the smallest example that shows it.

We confirm the report, work on a fix with you and publish an advisory when the fix is out. You are
named in it if you want to be.

## What counts

- Markup or script from an attribute, a property or data that runs in the page without the app
  asking for it.
- A component that needs a weaker Content Security Policy than the docs say.
- Anything in the published packages that sends data somewhere or runs on install.

HTML that your app itself puts into a slot is under the control of your app and not part of this.

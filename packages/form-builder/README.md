# @bonbonui/form-builder

[![npm version](https://img.shields.io/npm/v/@bonbonui/form-builder?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/form-builder) [![MIT license](https://img.shields.io/npm/l/@bonbonui/form-builder?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

People put a form together by clicking and dragging. You store it as JSON, show it anywhere and check the answers on your server.

[![A form in the form builder](https://bonbonui.dev/share/form-builder.png)](https://bonbonui.dev/form-builder/)

## Install

```sh
npm install @bonbonui/form-builder bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/form-builder'; // <bb-form-builder>, for the admin page
import '@bonbonui/form-builder/form-view'; // <bb-form-view>, for the page of your visitors
```

```html
<bb-form-builder label="Your form"></bb-form-builder>

<bb-form-view
  value='{"title":"Sign up","fields":[{"type":"email","name":"email","label":"Email","required":true}]}'
></bb-form-view>
```

```js
const builder = document.querySelector('bb-form-builder');
builder.addEventListener('change', () => save(builder.value)); // JSON text

const view = document.querySelector('bb-form-view');
view.addEventListener('bb-submit', (event) => send(event.detail.answers));
```

A browser can send anything, so check the answers again on your server:

```js
import { checkAnswers, parseForm } from '@bonbonui/form-builder/schema';

const { answers, problems } = checkAnswers(parseForm(stored), received);
```

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/form-builder` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/form-builder/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/editor`](https://www.npmjs.com/package/@bonbonui/editor)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/form-builder/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

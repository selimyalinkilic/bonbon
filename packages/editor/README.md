# @bonbonui/editor

[![npm version](https://img.shields.io/npm/v/@bonbonui/editor?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/editor) [![MIT license](https://img.shields.io/npm/l/@bonbonui/editor?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

A rich text editor and a viewer for what it writes. Headings, lists, tables, pictures and code; the content is JSON, never HTML.

[![The bonbonUI rich text editor with its toolbar](https://bonbonui.dev/share/editor.png)](https://bonbonui.dev/editor/)

## Install

```sh
npm install @bonbonui/editor bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/editor'; // <bb-editor> and <bb-rich-text>
import '@bonbonui/editor/rich-text'; // the viewer alone
import { parseContent } from '@bonbonui/editor/schema'; // for the server
```

```html
<bb-editor name="body" label="Message"></bb-editor>
<bb-rich-text value='{"type":"doc","content":[]}'></bb-rich-text>
```

The content is JSON, never HTML. **Check it on your server too:** a request can come from anywhere, so call `parseContent()` before you store it.

Built on [ProseMirror](https://prosemirror.net) (MIT).

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/editor` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/editor/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/form-builder`](https://www.npmjs.com/package/@bonbonui/form-builder)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/editor/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.

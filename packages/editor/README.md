# @bonbonui/editor

A rich text editor and a viewer for what it writes, in the look of `bonbonui`.

```js
import '@bonbonui/editor'; // <bb-editor> and <bb-rich-text>
import '@bonbonui/editor/rich-text'; // the viewer alone
import { parseContent } from '@bonbonui/editor/schema'; // for the server
```

```html
<bb-editor name="body" label="Message"></bb-editor>
<bb-rich-text value='{"type":"doc","content":[]}'></bb-rich-text>
```

The content is JSON, never HTML. **Check it on your server too:** a request can come from anywhere, so call `parseContent()` before you store it.

Built on [ProseMirror](https://prosemirror.net) (MIT). Documentation: https://bonbonui.dev/editor/

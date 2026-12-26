# @bonbon-ui/editor

A rich text editor and a viewer for what it writes, in the look of `bonbon-ui`.

```js
import '@bonbon-ui/editor'; // <bb-editor> and <bb-rich-text>
import '@bonbon-ui/editor/rich-text'; // the viewer alone
import { parseContent } from '@bonbon-ui/editor/schema'; // for the server
```

```html
<bb-editor name="body" label="Message"></bb-editor>
<bb-rich-text value='{"type":"doc","content":[]}'></bb-rich-text>
```

The content is JSON, never HTML. **Check it on your server too:** a request can come from anywhere, so call `parseContent()` before you store it.

Built on [ProseMirror](https://prosemirror.net) (MIT). Documentation: https://bonbon.sylab.dev/editor/

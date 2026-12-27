# @bonbon-ui/annotate

Marks up a picture, in the look of `bonbon-ui`: arrows, boxes, circles, a pen, text, numbers and hidden parts.

```js
import '@bonbon-ui/annotate'; // <bb-annotate>
```

```html
<bb-annotate>
  <img src="/screenshot.png" alt="The settings page" />
</bb-annotate>
```

```js
const file = await document.querySelector('bb-annotate').toBlob();
```

Nothing is sent anywhere. Documentation: https://bonbon.sylab.dev/annotate/

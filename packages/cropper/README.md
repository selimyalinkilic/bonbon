# @bonbonui/cropper

Cuts out a part of a picture, in the look of `bonbonui`: drag, zoom, turn, flip.

```js
import '@bonbonui/cropper'; // <bb-cropper>
```

```html
<bb-cropper aspect="1" shape="round" fixed>
  <img src="/portrait.jpg" alt="A portrait" />
</bb-cropper>
```

```js
const file = await document.querySelector('bb-cropper').toBlob({ width: 512 });
```

Nothing is sent anywhere. Documentation: https://bonbonui.dev/cropper/

# @bonbon-ui/cropper

Cuts out a part of a picture, in the look of `bonbon-ui`: drag, zoom, turn, flip.

```js
import '@bonbon-ui/cropper'; // <bb-cropper>
```

```html
<bb-cropper aspect="1" shape="round" fixed>
  <img src="/portrait.jpg" alt="A portrait" />
</bb-cropper>
```

```js
const file = await document.querySelector('bb-cropper').toBlob({ width: 512 });
```

Nothing is sent anywhere. Documentation: https://bonbon.sylab.dev/cropper/

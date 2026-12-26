# @bonbon-ui/video

A video player in the look of `bonbon-ui`, around your own `<video>` element.

```js
import '@bonbon-ui/video'; // <bb-video>
```

```html
<bb-video label="The lake at seven">
  <video src="/lake.mp4" poster="/lake.jpg" controls>
    <track kind="captions" src="/lake.vtt" srclang="en" label="English" />
  </video>
</bb-video>
```

Without script the controls of the browser stay. Documentation: https://bonbon.sylab.dev/video/

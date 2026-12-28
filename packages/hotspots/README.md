# @bonbon-ui/hotspots

Points on a picture that open a small box, in the look of `bonbon-ui`: shop the look, a tour of a product, a map.

```js
import '@bonbon-ui/hotspots'; // <bb-hotspots> and <bb-hotspot>
```

```html
<bb-hotspots>
  <img src="/room.jpg" alt="A reading corner" width="960" height="640" />
  <bb-hotspot x="27" y="38" label="Table lamp, $48">
    <strong>Table lamp</strong>
    <p>$48</p>
    <a href="/lamp">See the lamp</a>
  </bb-hotspot>
</bb-hotspots>
```

`x` and `y` are percent of the picture. Find them by clicking on your own picture: https://bonbon.sylab.dev/hotspots/

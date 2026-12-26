# @bonbon-ui/charts

Charts in the look of `bonbon-ui`: bars, lines, donuts and sparklines. They read a table that you write, or data that you set.

```js
import '@bonbon-ui/charts'; // all four
import '@bonbon-ui/charts/sparkline'; // one of them
```

```html
<bb-bar-chart label="Cups sold">
  <table>
    <thead>
      <tr>
        <th>Day</th>
        <th>Cups</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Monday</td>
        <td>120</td>
      </tr>
      <tr>
        <td>Tuesday</td>
        <td>148</td>
      </tr>
    </tbody>
  </table>
</bb-bar-chart>
```

Without script the table stays. Documentation: https://bonbon.sylab.dev/charts/
